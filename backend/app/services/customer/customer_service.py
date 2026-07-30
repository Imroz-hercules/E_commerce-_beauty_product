"""Customer profile service — lazy ensure_customer + CRUD/dashboard."""

from __future__ import annotations

import uuid

from sqlalchemy.orm import Session

from app.exceptions.base import ConflictException
from app.models.auth.user import User
from app.models.customer.customer import Customer
from app.models.enums import CustomerStatus
from app.repositories.customer.address_repository import AddressRepository
from app.repositories.customer.cart_repository import CartItemRepository
from app.repositories.customer.customer_repository import CustomerRepository
from app.repositories.customer.order_repository import OrderRepository
from app.repositories.customer.wishlist_repository import WishlistRepository
from app.schemas.customer.customer import CustomerResponse, CustomerUpdate, DashboardResponse
from app.services.base import BaseService
from app.utils.helpers import apply_soft_delete


def format_customer_number(sequence: int) -> str:
    return f"CUS-{sequence:06d}"


class CustomerService(BaseService):
    def __init__(self, db: Session) -> None:
        super().__init__(db)
        self.customers = CustomerRepository(db)
        self.addresses = AddressRepository(db)
        self.wishlist = WishlistRepository(db)
        self.cart_items = CartItemRepository(db)
        self.orders = OrderRepository(db)

    def ensure_customer(self, user: User) -> Customer:
        """Lazy-create or restore Customer linked to authenticated User."""
        existing = self.customers.get_by_user_id(user.id, include_deleted=True)
        if existing is not None:
            if existing.is_deleted:
                existing.is_deleted = False
                existing.is_active = True
                existing.deleted_at = None
                existing.status = CustomerStatus.ACTIVE
                existing.updated_by = user.id
            self._sync_from_user(existing, user)
            if not existing.customer_number:
                existing.customer_number = self._next_customer_number()
            self.db.commit()
            self.db.refresh(existing)
            return existing

        by_email = self.customers.get_by_email(user.email, include_deleted=True)
        if by_email is not None:
            if by_email.user_id and by_email.user_id != user.id:
                raise ConflictException("Customer email already linked to another user")
            if by_email.is_deleted:
                by_email.is_deleted = False
                by_email.is_active = True
                by_email.deleted_at = None
                by_email.status = CustomerStatus.ACTIVE
            by_email.user_id = user.id
            self._sync_from_user(by_email, user)
            if not by_email.customer_number:
                by_email.customer_number = self._next_customer_number()
            by_email.updated_by = user.id
            self.db.commit()
            self.db.refresh(by_email)
            return by_email

        customer = Customer(
            customer_number=self._next_customer_number(),
            email=user.email.lower().strip(),
            first_name=user.first_name,
            last_name=user.last_name,
            phone=user.phone,
            email_verified=user.email_verified,
            user_id=user.id,
            status=CustomerStatus.ACTIVE,
            created_by=user.id,
            updated_by=user.id,
        )
        self.customers.add(customer)
        self.db.flush()

        from app.services.notifications.notification_service import NotificationService

        NotificationService(self.db).notify_customer_registered(
            customer_id=customer.id,
            email=customer.email,
            user_id=user.id,
            commit=False,
        )

        self.db.commit()
        self.db.refresh(customer)
        return customer

    def get_me(self, customer: Customer) -> CustomerResponse:
        return CustomerResponse.model_validate(customer)

    def update_me(
        self,
        customer: Customer,
        payload: CustomerUpdate,
        *,
        actor_id: uuid.UUID | None = None,
    ) -> CustomerResponse:
        data = payload.model_dump(exclude_unset=True)
        if "email" in data and data["email"]:
            email = str(data["email"]).lower().strip()
            other = self.customers.get_by_email(email)
            if other is not None and other.id != customer.id:
                raise ConflictException("Email already in use")
            customer.email = email
            data.pop("email")
        for key, value in data.items():
            setattr(customer, key, value)
        if actor_id is not None:
            customer.updated_by = actor_id
        self.db.commit()
        self.db.refresh(customer)
        return CustomerResponse.model_validate(customer)

    def delete_me(
        self, customer: Customer, *, actor_id: uuid.UUID | None = None
    ) -> None:
        """Soft-delete customer profile; User login remains intact."""
        apply_soft_delete(customer)
        customer.status = CustomerStatus.INACTIVE
        if actor_id is not None:
            customer.updated_by = actor_id
        self.db.commit()

    def dashboard(self, customer: Customer) -> DashboardResponse:
        recent = self.orders.recent_for_customer(customer.id, limit=5)
        recent_orders = [
            {
                "id": str(o.id),
                "order_number": o.order_number,
                "status": o.status.value,
                "total": str(o.total),
                "currency": o.currency,
                "created_at": o.created_at.isoformat() if o.created_at else None,
            }
            for o in recent
        ]
        return DashboardResponse(
            recent_orders=recent_orders,
            wishlist_count=self.wishlist.count_for_customer(customer.id),
            cart_count=self.cart_items.count_items_for_customer(customer.id),
            address_count=self.addresses.count_for_customer(customer.id),
            account_completion=self._account_completion(customer),
            recommended_products=[],
        )

    def _next_customer_number(self) -> str:
        return format_customer_number(self.customers.next_customer_sequence())

    @staticmethod
    def _sync_from_user(customer: Customer, user: User) -> None:
        customer.email = user.email.lower().strip()
        customer.first_name = user.first_name
        customer.last_name = user.last_name
        customer.phone = user.phone
        customer.email_verified = user.email_verified

    def _account_completion(self, customer: Customer) -> int:
        checks = [
            bool(customer.first_name),
            bool(customer.last_name),
            bool(customer.email),
            bool(customer.phone),
            self.addresses.count_for_customer(customer.id) > 0,
        ]
        return int(round(100 * sum(1 for c in checks if c) / len(checks)))
