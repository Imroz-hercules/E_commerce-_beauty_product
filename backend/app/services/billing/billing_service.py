"""Smart Billing service — POS, Quick Payment, Returns."""

from __future__ import annotations

import json
import uuid
from datetime import date, datetime
from decimal import Decimal
from urllib.parse import quote_plus

from sqlalchemy import and_, func, or_, select
from sqlalchemy.orm import Session, selectinload

from app.exceptions.base import BusinessException, NotFoundException
from app.models.catalog.product import Product
from app.models.customer.customer import Customer
from app.models.enums import (
    CustomerStatus,
    InventoryAdjustmentType,
    OrderStatus,
    OrderType,
    PaymentMode,
    PaymentStatus,
    ProductStatus,
    SalesChannel,
    SalesReturnStatus,
)
from app.models.inventory.inventory import Inventory
from app.models.inventory.inventory_history import InventoryHistory
from app.models.order.order import Order
from app.models.order.order_item import OrderItem
from app.models.order.order_status_history import OrderStatusHistory
from app.models.order.order_timeline import OrderTimeline
from app.models.order.payment import Payment
from app.models.order.refund import Refund
from app.models.order.sales_return import SalesReturn, SalesReturnItem
from app.repositories.catalog.inventory_repository import InventoryRepository
from app.repositories.catalog.product_repository import ProductRepository
from app.repositories.customer.customer_repository import CustomerRepository
from app.repositories.customer.order_repository import OrderRepository
from app.repositories.payments import PaymentRepository
from app.schemas.billing import (
    BillingHistoryParams,
    HistoryResponse,
    HistoryRow,
    InvoiceLineItem,
    InvoiceResponse,
    PaymentStatusResponse,
    PosCashSaleRequest,
    PosUpiQrRequest,
    ProductSearchResult,
    QrPaymentResponse,
    QuickPaymentRequest,
    ReturnCreateRequest,
    SaleResponse,
)
from app.core.config import settings
from app.schemas.common import build_pagination
from app.services.base import BaseService
from app.services.customer.order_service import format_daily_number
from app.services.payments.fulfillment_service import PaymentFulfillmentService
from app.services.payments.inventory_commit_service import InventoryCommitService
from app.services.payments.razorpay_client import RazorpayClient, amount_to_paise
from app.utils.helpers import utc_now


class BillingService(BaseService):
    """Smart Billing: POS, Quick Payment, Returns."""

    def __init__(self, db: Session) -> None:
        super().__init__(db)
        self.products = ProductRepository(db)
        self.customers = CustomerRepository(db)
        self.orders = OrderRepository(db)
        self.payments = PaymentRepository(db)
        self.inventory = InventoryRepository(db)
        self.inventory_commit = InventoryCommitService(db)
        self.fulfillment = PaymentFulfillmentService(db)
        self.razorpay = RazorpayClient()

    def _build_upi_qr_payload(
        self,
        *,
        amount: Decimal,
        order_id: uuid.UUID,
        order_number: str,
        channel: str,
        description: str,
    ) -> tuple[str, str, str, str, str]:
        """
        Create Razorpay order + payment link for counter UPI.

        Returns:
            provider_order_id, payment_link_id, short_url, qr_payload, qr_image_url
        """
        settings.require_razorpay_keys()
        amount_paise = amount_to_paise(amount)
        notes = {
            "order_id": str(order_id),
            "order_number": order_number,
            "channel": channel,
        }

        rz_order = self.razorpay.create_order(
            amount_paise=amount_paise,
            currency=settings.payment_currency or "INR",
            receipt=order_number[:40],
            notes=notes,
        )
        provider_order_id = str(rz_order["id"])

        # Prefer Payment Link (reliable QR URL for test + live UPI)
        link = self.razorpay.create_payment_link(
            amount_paise=amount_paise,
            currency=settings.payment_currency or "INR",
            description=description,
            reference_id=order_number[:40],
            notes={**notes, "razorpay_order_id": provider_order_id},
        )
        payment_link_id = str(link["id"])
        short_url = str(link.get("short_url") or "")
        if not short_url:
            raise BusinessException("Razorpay payment link missing short_url")

        qr_image_url = (
            f"https://api.qrserver.com/v1/create-qr-code/?size=280x280&data="
            f"{quote_plus(short_url)}"
        )
        return provider_order_id, payment_link_id, short_url, short_url, qr_image_url

    def _qr_response(
        self,
        *,
        payment: Payment,
        order: Order,
        amount: Decimal,
        qr_payload: str,
        qr_image_url: str,
        payment_link_id: str | None,
        payment_link_url: str | None,
    ) -> QrPaymentResponse:
        key_id = settings.razorpay_key_id or None
        return QrPaymentResponse(
            payment_id=payment.id,
            order_id=order.id,
            order_number=order.order_number,
            amount=amount,
            qr_payload=qr_payload,
            qr_image_url=qr_image_url,
            razorpay_key_id=key_id,
            razorpay_order_id=payment.provider_order_id,
            payment_link_id=payment_link_id,
            payment_link_url=payment_link_url,
        )

    def _try_fulfill_from_razorpay(self, payment: Payment, order: Order) -> Payment:
        """Poll Razorpay payment link / order payments and fulfill if paid."""
        if payment.status == PaymentStatus.CAPTURED:
            return payment

        provider_payment_id: str | None = None
        gateway: dict | None = None

        # 1) Payment link status
        link_id = payment.qr_reference
        if link_id and str(link_id).startswith("plink_"):
            try:
                link = self.razorpay.fetch_payment_link(str(link_id))
                if link.get("status") == "paid":
                    payments = link.get("payments") or []
                    if isinstance(payments, list) and payments:
                        first = payments[0]
                        if isinstance(first, dict):
                            provider_payment_id = str(
                                first.get("payment_id") or first.get("id") or ""
                            ) or None
                    gateway = link
            except Exception:  # noqa: BLE001
                pass

        # 2) Order payments
        if provider_payment_id is None and payment.provider_order_id:
            try:
                bundle = self.razorpay.fetch_order_payments(payment.provider_order_id)
                for item in bundle.get("items") or []:
                    status = str(item.get("status") or "")
                    if status in {"captured", "authorized"}:
                        provider_payment_id = str(item.get("id"))
                        gateway = item
                        break
            except Exception:  # noqa: BLE001
                pass

        if not provider_payment_id:
            return payment

        order, payment, _ = self.fulfillment.fulfill(
            payment,
            provider_payment_id=provider_payment_id,
            gateway_response=gateway,
            actor_id=order.cashier_id,
            commit=True,
        )
        return payment

    def ensure_walk_in_customer(self) -> Customer:
        """Find or create the system Walk-in customer."""
        stmt = select(Customer).where(
            or_(
                Customer.email == "walkin@beautystore.local",
                Customer.customer_number == "WALKIN",
            ),
            Customer.is_deleted.is_(False),
        )
        customer = self.db.scalars(stmt).first()
        if customer is not None:
            return customer

        walk_in = Customer(
            first_name="Walk-in",
            last_name="Customer",
            email="walkin@beautystore.local",
            customer_number="WALKIN",
            status=CustomerStatus.ACTIVE,
        )
        self.db.add(walk_in)
        self.db.flush()
        return walk_in

    def resolve_customer(self, ref: str | uuid.UUID | None) -> Customer:
        """Resolve walk-in, UUID, phone, email, or customer number."""
        if ref is None:
            return self.ensure_walk_in_customer()

        term = str(ref).strip()
        if not term:
            return self.ensure_walk_in_customer()

        try:
            customer_id = uuid.UUID(term)
        except ValueError:
            customer_id = None

        if customer_id is not None:
            customer = self.customers.get_by_id(customer_id)
            if customer is not None:
                return customer

        digits = "".join(ch for ch in term if ch.isdigit())
        filters = [
            Customer.email.ilike(term),
            Customer.customer_number.ilike(term),
            Customer.customer_number.ilike(f"CUS-{term.zfill(6)}"),
            Customer.customer_number.ilike(f"%{term}%"),
        ]
        if digits:
            filters.append(Customer.phone.ilike(f"%{digits}%"))
        if "@" in term:
            filters.append(Customer.email.ilike(f"%{term}%"))

        customer = self.db.scalars(
            select(Customer)
            .where(Customer.is_deleted.is_(False), or_(*filters))
            .order_by(Customer.created_at.desc())
            .limit(1)
        ).first()
        if customer is not None:
            return customer

        raise NotFoundException(
            f"Customer not found for “{term}”. Use phone, email, CUS number, or Walk-in."
        )

    def search_customers(self, q: str, *, limit: int = 10) -> list[Customer]:
        """Search customers for POS picker."""
        term = q.strip()
        if not term:
            return []

        digits = "".join(ch for ch in term if ch.isdigit())
        like = f"%{term}%"
        filters = [
            Customer.email.ilike(like),
            Customer.first_name.ilike(like),
            Customer.last_name.ilike(like),
            Customer.customer_number.ilike(like),
            func.concat(Customer.first_name, " ", Customer.last_name).ilike(like),
        ]
        if digits:
            filters.append(Customer.phone.ilike(f"%{digits}%"))

        return list(
            self.db.scalars(
                select(Customer)
                .where(
                    Customer.is_deleted.is_(False),
                    Customer.customer_number.is_distinct_from("WALKIN"),
                    or_(*filters),
                )
                .order_by(Customer.first_name.asc())
                .limit(limit)
            ).all()
        )

    def search_products(self, q: str, *, limit: int = 24) -> list[ProductSearchResult]:
        """Search active products by barcode (exact) or sku/name/description (ilike)."""
        term = q.strip()
        stmt = (
            select(Product, Inventory)
            .outerjoin(
                Inventory,
                and_(
                    Product.id == Inventory.product_id,
                    Inventory.is_deleted.is_(False),
                ),
            )
            .where(
                Product.is_deleted.is_(False),
                Product.status == ProductStatus.ACTIVE,
            )
        )

        if term:
            like = f"%{term}%"
            stmt = stmt.where(
                or_(
                    Product.barcode == term,
                    Product.sku.ilike(like),
                    Product.name.ilike(like),
                    Product.short_description.ilike(like),
                )
            )

        stmt = stmt.order_by(Product.name.asc()).limit(limit)
        rows = self.db.execute(stmt).all()

        results = []
        for product, inv in rows:
            results.append(
                ProductSearchResult(
                    id=product.id,
                    name=product.name,
                    sku=product.sku,
                    barcode=product.barcode,
                    price=product.price,
                    gst_percent=product.gst_percent,
                    hsn_code=product.hsn_code,
                    thumbnail_url=product.thumbnail_url,
                    stock=inv.stock if inv else 0,
                    available=inv.available if inv else 0,
                )
            )
        return results

    def complete_pos_cash_sale(
        self,
        payload: PosCashSaleRequest,
        *,
        cashier_id: uuid.UUID,
    ) -> SaleResponse:
        """POS cash sale: immediate paid, invoice, stock deduction."""
        customer = self.resolve_customer(payload.customer_id)

        product_ids = [item.product_id for item in payload.items]
        products_dict = {
            p.id: p for p in self.db.scalars(
                select(Product).where(Product.id.in_(product_ids))
            ).all()
        }

        order_items = []
        subtotal = Decimal("0")
        tax_total = Decimal("0")

        for line in payload.items:
            product = products_dict.get(line.product_id)
            if product is None:
                raise NotFoundException(f"Product {line.product_id} not found")

            inv = self.inventory.get_by_product_id(product.id)
            if inv is None or inv.available < line.quantity:
                raise BusinessException(
                    f"Insufficient stock for {product.name}"
                )

            unit_price = line.unit_price or product.price
            line_subtotal = unit_price * line.quantity
            line_discount = line.discount_amount
            taxable_line = line_subtotal - line_discount

            gst_percent = product.gst_percent
            tax_amount = (taxable_line * gst_percent / Decimal("100")).quantize(
                Decimal("0.01")
            )

            line_total = taxable_line + tax_amount

            order_items.append(
                OrderItem(
                    product_id=product.id,
                    product_name=product.name,
                    sku=product.sku,
                    thumbnail_url=product.thumbnail_url,
                    quantity=line.quantity,
                    unit_price=unit_price,
                    line_total=line_total,
                    gst_percent=gst_percent,
                    hsn_code=product.hsn_code,
                    tax_amount=tax_amount,
                    created_by=cashier_id,
                    updated_by=cashier_id,
                )
            )
            subtotal += line_subtotal - line_discount
            tax_total += tax_amount

        discount_amount = payload.discount_amount
        total = subtotal + tax_total - discount_amount

        today = date.today()
        order_seq = self.orders.next_daily_sequence("ORD", Order.order_number, today)
        order_number = format_daily_number("ORD", today, order_seq)

        inv_seq = self.orders.next_daily_sequence("INV", Order.invoice_number, today)
        invoice_number = format_daily_number("INV", today, inv_seq)

        order = Order(
            order_number=order_number,
            invoice_number=invoice_number,
            customer_id=customer.id,
            order_type=OrderType.PRODUCT,
            sales_channel=SalesChannel.POS,
            cashier_id=cashier_id,
            status=OrderStatus.CONFIRMED,
            payment_status=PaymentStatus.CAPTURED,
            subtotal=subtotal,
            tax_amount=tax_total,
            discount_amount=discount_amount,
            total=total,
            notes=payload.notes,
            item_count=len(order_items),
            created_by=cashier_id,
            updated_by=cashier_id,
        )
        self.db.add(order)
        self.db.flush()

        for item in order_items:
            item.order_id = order.id
            self.db.add(item)

        payment = Payment(
            order_id=order.id,
            amount=total,
            status=PaymentStatus.CAPTURED,
            payment_mode=PaymentMode.CASH.value,
            paid_at=utc_now(),
            provider="manual",
            method="cash",
            created_by=cashier_id,
            updated_by=cashier_id,
        )
        self.db.add(payment)
        self.db.flush()

        self.db.add(
            OrderStatusHistory(
                order_id=order.id,
                status=OrderStatus.CONFIRMED,
                label="POS Cash Sale",
                note="Immediate cash payment",
                created_by=cashier_id,
                updated_by=cashier_id,
            )
        )
        self.db.add(
            OrderTimeline(
                order_id=order.id,
                event="pos_sale_completed",
                notes="POS cash sale completed",
                created_by=cashier_id,
                updated_by=cashier_id,
            )
        )

        for item in order_items:
            inv = self.inventory.get_by_product_id(item.product_id)
            if inv is None:
                continue
            qty = int(item.quantity)
            stock_before = inv.stock
            inv.stock = max(stock_before - qty, 0)
            inv.available = max(inv.stock - inv.reserved, 0)
            inv.updated_by = cashier_id

            self.db.add(
                InventoryHistory(
                    inventory_id=inv.id,
                    product_id=inv.product_id,
                    adjustment_type=InventoryAdjustmentType.SALE,
                    quantity_delta=-qty,
                    quantity_before=stock_before,
                    quantity_after=inv.stock,
                    reason="POS cash sale",
                    reference=order.order_number,
                    reference_type="order",
                    reference_id=order.id,
                    created_by=cashier_id,
                    updated_by=cashier_id,
                )
            )

        self.db.commit()

        return SaleResponse(
            order_id=order.id,
            order_number=order.order_number,
            invoice_number=order.invoice_number,
            payment_id=payment.id,
            amount=total,
            status=order.status,
            payment_status=order.payment_status,
            sales_channel=order.sales_channel,
            created_at=order.created_at,
        )

    def create_pos_upi_qr(
        self,
        payload: PosUpiQrRequest,
        *,
        cashier_id: uuid.UUID,
    ) -> QrPaymentResponse:
        """Create pending POS UPI order + Razorpay QR."""
        customer = self.resolve_customer(payload.customer_id)

        product_ids = [item.product_id for item in payload.items]
        products_dict = {
            p.id: p for p in self.db.scalars(
                select(Product).where(Product.id.in_(product_ids))
            ).all()
        }

        order_items = []
        subtotal = Decimal("0")
        tax_total = Decimal("0")

        for line in payload.items:
            product = products_dict.get(line.product_id)
            if product is None:
                raise NotFoundException(f"Product {line.product_id} not found")

            inv = self.inventory.get_by_product_id(product.id)
            if inv is None or inv.available < line.quantity:
                raise BusinessException(
                    f"Insufficient stock for {product.name}"
                )

            unit_price = line.unit_price or product.price
            line_subtotal = unit_price * line.quantity
            line_discount = line.discount_amount
            taxable_line = line_subtotal - line_discount

            gst_percent = product.gst_percent
            tax_amount = (taxable_line * gst_percent / Decimal("100")).quantize(
                Decimal("0.01")
            )

            line_total = taxable_line + tax_amount

            order_items.append(
                OrderItem(
                    product_id=product.id,
                    product_name=product.name,
                    sku=product.sku,
                    thumbnail_url=product.thumbnail_url,
                    quantity=line.quantity,
                    unit_price=unit_price,
                    line_total=line_total,
                    gst_percent=gst_percent,
                    hsn_code=product.hsn_code,
                    tax_amount=tax_amount,
                    created_by=cashier_id,
                    updated_by=cashier_id,
                )
            )
            subtotal += line_subtotal - line_discount
            tax_total += tax_amount

        discount_amount = payload.discount_amount
        total = subtotal + tax_total - discount_amount

        today = date.today()
        order_seq = self.orders.next_daily_sequence("ORD", Order.order_number, today)
        order_number = format_daily_number("ORD", today, order_seq)

        order = Order(
            order_number=order_number,
            customer_id=customer.id,
            order_type=OrderType.PRODUCT,
            sales_channel=SalesChannel.POS,
            cashier_id=cashier_id,
            status=OrderStatus.PENDING,
            payment_status=PaymentStatus.PENDING,
            subtotal=subtotal,
            tax_amount=tax_total,
            discount_amount=discount_amount,
            total=total,
            notes=payload.notes,
            item_count=len(order_items),
            created_by=cashier_id,
            updated_by=cashier_id,
        )
        self.db.add(order)
        self.db.flush()

        for item in order_items:
            item.order_id = order.id
            self.db.add(item)

        try:
            (
                provider_order_id,
                payment_link_id,
                short_url,
                qr_payload,
                qr_image_url,
            ) = self._build_upi_qr_payload(
                amount=total,
                order_id=order.id,
                order_number=order_number,
                channel="POS",
                description=f"POS sale {order_number}",
            )
        except Exception as exc:  # noqa: BLE001
            raise BusinessException(f"Razorpay UPI setup failed: {exc}") from exc

        payment = Payment(
            order_id=order.id,
            amount=total,
            status=PaymentStatus.PENDING,
            payment_mode=PaymentMode.UPI.value,
            provider="razorpay",
            method="upi",
            provider_order_id=provider_order_id,
            qr_reference=payment_link_id,
            gateway_response=json.dumps({"payment_link_url": short_url}),
            created_by=cashier_id,
            updated_by=cashier_id,
        )
        self.db.add(payment)
        self.db.flush()

        self.db.add(
            OrderTimeline(
                order_id=order.id,
                event="upi_qr_generated",
                notes="UPI QR generated via Razorpay payment link",
                created_by=cashier_id,
                updated_by=cashier_id,
            )
        )

        self.db.commit()

        return self._qr_response(
            payment=payment,
            order=order,
            amount=total,
            qr_payload=qr_payload,
            qr_image_url=qr_image_url,
            payment_link_id=payment_link_id,
            payment_link_url=short_url,
        )

    def complete_quick_payment(
        self,
        payload: QuickPaymentRequest,
        *,
        cashier_id: uuid.UUID,
    ) -> SaleResponse:
        """Quick payment cash: immediate paid, receipt."""
        if payload.payment_mode != PaymentMode.CASH:
            raise BusinessException("Use create_quick_upi for UPI")

        customer = self.resolve_customer(payload.customer_id)

        today = date.today()
        order_seq = self.orders.next_daily_sequence("ORD", Order.order_number, today)
        order_number = format_daily_number("ORD", today, order_seq)

        inv_seq = self.orders.next_daily_sequence("INV", Order.invoice_number, today)
        invoice_number = format_daily_number("INV", today, inv_seq)

        order = Order(
            order_number=order_number,
            invoice_number=invoice_number,
            customer_id=customer.id,
            order_type=OrderType.QUICK_PAYMENT,
            sales_channel=SalesChannel.QUICK,
            cashier_id=cashier_id,
            description=payload.description,
            status=OrderStatus.CONFIRMED,
            payment_status=PaymentStatus.CAPTURED,
            subtotal=payload.amount,
            tax_amount=Decimal("0"),
            discount_amount=Decimal("0"),
            total=payload.amount,
            notes=payload.notes,
            item_count=0,
            created_by=cashier_id,
            updated_by=cashier_id,
        )
        self.db.add(order)
        self.db.flush()

        payment = Payment(
            order_id=order.id,
            amount=payload.amount,
            status=PaymentStatus.CAPTURED,
            payment_mode=PaymentMode.CASH.value,
            paid_at=utc_now(),
            provider="manual",
            method="cash",
            created_by=cashier_id,
            updated_by=cashier_id,
        )
        self.db.add(payment)
        self.db.flush()

        self.db.add(
            OrderTimeline(
                order_id=order.id,
                event="quick_payment_completed",
                notes="Quick cash payment",
                created_by=cashier_id,
                updated_by=cashier_id,
            )
        )

        self.db.commit()

        return SaleResponse(
            order_id=order.id,
            order_number=order.order_number,
            invoice_number=order.invoice_number,
            payment_id=payment.id,
            amount=payload.amount,
            status=order.status,
            payment_status=order.payment_status,
            sales_channel=order.sales_channel,
            created_at=order.created_at,
        )

    def create_quick_upi(
        self,
        payload: QuickPaymentRequest,
        *,
        cashier_id: uuid.UUID,
    ) -> QrPaymentResponse:
        """Quick payment UPI: pending + QR."""
        if payload.payment_mode != PaymentMode.UPI:
            raise BusinessException("Use complete_quick_payment for cash")

        customer = self.resolve_customer(payload.customer_id)

        today = date.today()
        order_seq = self.orders.next_daily_sequence("ORD", Order.order_number, today)
        order_number = format_daily_number("ORD", today, order_seq)

        order = Order(
            order_number=order_number,
            customer_id=customer.id,
            order_type=OrderType.QUICK_PAYMENT,
            sales_channel=SalesChannel.QUICK,
            cashier_id=cashier_id,
            description=payload.description,
            status=OrderStatus.PENDING,
            payment_status=PaymentStatus.PENDING,
            subtotal=payload.amount,
            tax_amount=Decimal("0"),
            discount_amount=Decimal("0"),
            total=payload.amount,
            notes=payload.notes,
            item_count=0,
            created_by=cashier_id,
            updated_by=cashier_id,
        )
        self.db.add(order)
        self.db.flush()

        try:
            (
                provider_order_id,
                payment_link_id,
                short_url,
                qr_payload,
                qr_image_url,
            ) = self._build_upi_qr_payload(
                amount=payload.amount,
                order_id=order.id,
                order_number=order_number,
                channel="QUICK",
                description=payload.description,
            )
        except Exception as exc:  # noqa: BLE001
            raise BusinessException(f"Razorpay UPI setup failed: {exc}") from exc

        payment = Payment(
            order_id=order.id,
            amount=payload.amount,
            status=PaymentStatus.PENDING,
            payment_mode=PaymentMode.UPI.value,
            provider="razorpay",
            method="upi",
            provider_order_id=provider_order_id,
            qr_reference=payment_link_id,
            gateway_response=json.dumps({"payment_link_url": short_url}),
            created_by=cashier_id,
            updated_by=cashier_id,
        )
        self.db.add(payment)
        self.db.flush()

        self.db.add(
            OrderTimeline(
                order_id=order.id,
                event="quick_upi_qr_generated",
                notes="Quick UPI QR generated via Razorpay payment link",
                created_by=cashier_id,
                updated_by=cashier_id,
            )
        )

        self.db.commit()

        return self._qr_response(
            payment=payment,
            order=order,
            amount=payload.amount,
            qr_payload=qr_payload,
            qr_image_url=qr_image_url,
            payment_link_id=payment_link_id,
            payment_link_url=short_url,
        )

    def get_payment_status(self, payment_id: uuid.UUID) -> PaymentStatusResponse:
        """Return payment status; poll Razorpay and fulfill when paid."""
        payment = self.payments.get_by_id(payment_id)
        if payment is None:
            raise NotFoundException("Payment not found")

        order = payment.order or self.orders.get_by_id(payment.order_id)
        if order is None:
            raise NotFoundException("Order not found")

        if payment.status != PaymentStatus.CAPTURED and payment.payment_mode == PaymentMode.UPI.value:
            payment = self._try_fulfill_from_razorpay(payment, order)
            # refresh order after fulfill
            order = payment.order or self.orders.get_by_id(payment.order_id) or order

        return PaymentStatusResponse(
            payment_id=payment.id,
            order_id=order.id,
            status=payment.status,
            amount=payment.amount,
            paid_at=payment.paid_at,
            invoice_number=order.invoice_number,
        )

    def cancel_pending_payment(
        self,
        payment_id: uuid.UUID,
        *,
        cashier_id: uuid.UUID,
    ) -> None:
        """Cancel pending payment + order."""
        payment = self.payments.get_by_id(payment_id)
        if payment is None:
            raise NotFoundException("Payment not found")
        if payment.status != PaymentStatus.PENDING:
            raise BusinessException("Payment is not pending")

        order = payment.order or self.orders.get_by_id(payment.order_id)
        if order is None:
            raise NotFoundException("Order not found")

        payment.status = PaymentStatus.CANCELLED
        payment.updated_by = cashier_id

        order.status = OrderStatus.CANCELLED
        order.payment_status = PaymentStatus.CANCELLED
        order.updated_by = cashier_id

        self.db.add(
            OrderTimeline(
                order_id=order.id,
                event="payment_cancelled",
                notes="Payment cancelled by cashier",
                created_by=cashier_id,
                updated_by=cashier_id,
            )
        )

        self.db.commit()

    def list_history(self, params: BillingHistoryParams) -> HistoryResponse:
        """Unified sales history across all channels."""
        stmt = (
            select(Order, Customer, Payment)
            .join(Customer, Order.customer_id == Customer.id)
            .outerjoin(
                Payment,
                and_(
                    Payment.order_id == Order.id,
                    Payment.status.in_([
                        PaymentStatus.PENDING,
                        PaymentStatus.CAPTURED,
                        PaymentStatus.REFUNDED,
                        PaymentStatus.PARTIALLY_REFUNDED,
                    ]),
                ),
            )
            .where(Order.is_deleted.is_(False))
        )

        if params.channel:
            stmt = stmt.where(Order.sales_channel == params.channel)
        if params.status:
            stmt = stmt.where(Order.payment_status == params.status)
        if params.payment_mode:
            stmt = stmt.where(Payment.payment_mode == params.payment_mode)
        if params.search:
            search_term = f"%{params.search}%"
            stmt = stmt.where(
                or_(
                    Order.invoice_number.ilike(search_term),
                    Order.order_number.ilike(search_term),
                    Customer.first_name.ilike(search_term),
                    Customer.last_name.ilike(search_term),
                    Customer.phone.ilike(search_term),
                )
            )
        if params.date_from:
            stmt = stmt.where(Order.created_at >= params.date_from)
        if params.date_to:
            stmt = stmt.where(Order.created_at < params.date_to)

        stmt_count = select(func.count()).select_from(stmt.subquery())
        total = self.db.scalar(stmt_count) or 0

        stmt = stmt.order_by(Order.created_at.desc())
        stmt = stmt.offset((params.page - 1) * params.page_size).limit(params.page_size)

        rows = self.db.execute(stmt).all()

        items = []
        for order, customer, payment in rows:
            items.append(
                HistoryRow(
                    order_id=order.id,
                    invoice_number=order.invoice_number,
                    order_number=order.order_number,
                    customer_name=f"{customer.first_name} {customer.last_name}".strip(),
                    customer_phone=customer.phone,
                    created_at=order.created_at,
                    payment_mode=payment.payment_mode if payment else None,
                    amount=order.total,
                    channel=order.sales_channel,
                    order_status=order.status,
                    payment_status=order.payment_status,
                )
            )

        meta = build_pagination(page=params.page, page_size=params.page_size, total=total)
        return HistoryResponse(
            items=items,
            total=total,
            page=meta.page,
            page_size=meta.page_size,
            total_pages=meta.total_pages,
        )

    def get_invoice(self, order_id: uuid.UUID) -> InvoiceResponse:
        """Full invoice/receipt payload."""
        order = self.db.scalars(
            select(Order)
            .where(Order.id == order_id, Order.is_deleted.is_(False))
            .options(
                selectinload(Order.customer),
                selectinload(Order.items),
                selectinload(Order.payments),
            )
        ).first()

        if order is None:
            raise NotFoundException("Order not found")

        customer = order.customer
        payment = order.payments[0] if order.payments else None

        line_items = [
            InvoiceLineItem(
                order_item_id=item.id,
                product_name=item.product_name,
                sku=item.sku,
                hsn_code=item.hsn_code,
                quantity=item.quantity,
                unit_price=item.unit_price,
                gst_percent=item.gst_percent or Decimal("0"),
                tax_amount=item.tax_amount or Decimal("0"),
                line_total=item.line_total,
            )
            for item in order.items
        ]

        payment_mode = None
        if payment is not None and payment.payment_mode is not None:
            payment_mode = getattr(payment.payment_mode, "value", payment.payment_mode)

        return InvoiceResponse(
            order_id=order.id,
            order_number=order.order_number,
            invoice_number=order.invoice_number,
            order_type=order.order_type.value,
            sales_channel=order.sales_channel,
            customer_name=f"{customer.first_name} {customer.last_name}".strip(),
            customer_phone=customer.phone,
            description=order.description,
            items=line_items,
            subtotal=order.subtotal,
            discount_amount=order.discount_amount,
            tax_amount=order.tax_amount,
            total=order.total,
            payment_mode=payment_mode,
            payment_status=order.payment_status,
            qr_reference=payment.qr_reference if payment else None,
            created_at=order.created_at,
        )

    def create_return(
        self,
        payload: ReturnCreateRequest,
        *,
        actor_id: uuid.UUID,
    ) -> dict:
        """Create return + restock + refund."""
        order = self.db.scalars(
            select(Order)
            .where(Order.id == payload.order_id, Order.is_deleted.is_(False))
            .options(selectinload(Order.items), selectinload(Order.payments))
        ).first()

        if order is None:
            raise NotFoundException("Order not found")

        if order.payment_status not in [
            PaymentStatus.CAPTURED,
            PaymentStatus.PARTIALLY_REFUNDED,
        ]:
            raise BusinessException("Order not eligible for return")

        refund_amount = Decimal("0")
        return_items = []

        if order.order_type == OrderType.PRODUCT and payload.items:
            item_map = {item.id: item for item in order.items}
            for ret_line in payload.items:
                order_item = item_map.get(ret_line.order_item_id)
                if order_item is None:
                    raise NotFoundException("Order item not found")
                if ret_line.quantity > order_item.quantity:
                    raise BusinessException("Return qty exceeds sold qty")

                line_total = (
                    order_item.line_total * ret_line.quantity / order_item.quantity
                ).quantize(Decimal("0.01"))
                tax_reversed = (
                    order_item.tax_amount * ret_line.quantity / order_item.quantity
                ).quantize(Decimal("0.01"))

                refund_amount += line_total
                return_items.append(
                    SalesReturnItem(
                        order_item_id=order_item.id,
                        quantity=ret_line.quantity,
                        line_total=line_total,
                        tax_reversed=tax_reversed,
                        created_by=actor_id,
                        updated_by=actor_id,
                    )
                )

                inv = self.inventory.get_by_product_id(order_item.product_id)
                if inv:
                    stock_before = inv.stock
                    inv.stock += ret_line.quantity
                    inv.available = max(inv.stock - inv.reserved, 0)
                    inv.updated_by = actor_id

                    self.db.add(
                        InventoryHistory(
                            inventory_id=inv.id,
                            product_id=inv.product_id,
                            adjustment_type=InventoryAdjustmentType.RETURN,
                            quantity_delta=ret_line.quantity,
                            quantity_before=stock_before,
                            quantity_after=inv.stock,
                            reason="Sales return",
                            reference=order.order_number,
                            reference_type="return",
                            reference_id=order.id,
                            created_by=actor_id,
                            updated_by=actor_id,
                        )
                    )
        elif order.order_type == OrderType.QUICK_PAYMENT:
            refund_amount = payload.amount or order.total

        sales_return = SalesReturn(
            order_id=order.id,
            amount=refund_amount,
            reason=payload.reason,
            status=SalesReturnStatus.COMPLETED,
            refund_method=payload.refund_method,
            created_by=actor_id,
            updated_by=actor_id,
        )
        self.db.add(sales_return)
        self.db.flush()

        for item in return_items:
            item.sales_return_id = sales_return.id
            self.db.add(item)

        payment = order.payments[0] if order.payments else None
        if payment:
            refund = Refund(
                payment_id=payment.id,
                order_id=order.id,
                amount=refund_amount,
                status=PaymentStatus.PENDING,
                reason=payload.reason,
                created_by=actor_id,
                updated_by=actor_id,
            )
            self.db.add(refund)
            self.db.flush()

            sales_return.refund_id = refund.id

            total_refunded = sum(
                (r.amount for r in self.db.scalars(
                    select(Refund).where(Refund.order_id == order.id)
                ).all()),
                Decimal("0"),
            )

            if total_refunded >= order.total:
                order.payment_status = PaymentStatus.REFUNDED
                order.status = OrderStatus.REFUNDED
            else:
                order.payment_status = PaymentStatus.PARTIALLY_REFUNDED
            order.updated_by = actor_id

            if payload.refund_method == "original" and payment.provider_payment_id:
                try:
                    rz_refund = self.razorpay.create_refund(
                        payment.provider_payment_id,
                        amount_paise=amount_to_paise(refund_amount),
                        notes={
                            "order_id": str(order.id),
                            "return_id": str(sales_return.id),
                        },
                    )
                    refund.provider_refund_id = rz_refund.get("id")
                    refund.status = PaymentStatus.CAPTURED
                except Exception:  # noqa: BLE001 — keep local refund record
                    pass
            else:
                refund.status = PaymentStatus.CAPTURED

        self.db.add(
            OrderTimeline(
                order_id=order.id,
                event="return_created",
                notes=f"Return created: {refund_amount}",
                created_by=actor_id,
                updated_by=actor_id,
            )
        )

        self.db.commit()

        return {
            "sales_return_id": str(sales_return.id),
            "order_id": str(order.id),
            "refund_amount": float(refund_amount),
            "status": sales_return.status.value,
        }

    def list_returns(self, *, limit: int = 100) -> list[dict]:
        rows = self.db.scalars(
            select(SalesReturn)
            .where(SalesReturn.is_deleted.is_(False))
            .order_by(SalesReturn.created_at.desc())
            .limit(limit)
        ).all()
        return [
            {
                "id": str(r.id),
                "order_id": str(r.order_id),
                "amount": float(r.amount),
                "reason": r.reason,
                "status": r.status.value,
                "refund_method": r.refund_method,
                "created_at": r.created_at.isoformat() if r.created_at else None,
            }
            for r in rows
        ]

    def get_return(self, return_id: uuid.UUID) -> dict:
        row = self.db.get(SalesReturn, return_id)
        if row is None or row.is_deleted:
            raise NotFoundException("Return not found")
        return {
            "id": str(row.id),
            "order_id": str(row.order_id),
            "amount": float(row.amount),
            "reason": row.reason,
            "status": row.status.value,
            "refund_method": row.refund_method,
            "created_at": row.created_at.isoformat() if row.created_at else None,
        }
