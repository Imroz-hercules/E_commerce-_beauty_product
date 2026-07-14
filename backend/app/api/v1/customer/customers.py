"""Customer profile API routes."""

from __future__ import annotations

from fastapi import APIRouter, status

from app.api import success_response
from app.dependencies import CurrentCustomer, DbSession
from app.schemas.common import APIResponse
from app.schemas.customer.customer import CustomerResponse, CustomerUpdate, DashboardResponse
from app.services.customer.customer_service import CustomerService

router = APIRouter(prefix="/customers", tags=["Customers"])


@router.get("/me", response_model=APIResponse[CustomerResponse])
def get_me(customer: CurrentCustomer, db: DbSession) -> APIResponse[CustomerResponse]:
    data = CustomerService(db).get_me(customer)
    return success_response(data, message="Customer fetched successfully")


@router.put("/me", response_model=APIResponse[CustomerResponse])
def update_me(
    payload: CustomerUpdate,
    customer: CurrentCustomer,
    db: DbSession,
) -> APIResponse[CustomerResponse]:
    data = CustomerService(db).update_me(customer, payload, actor_id=customer.user_id)
    return success_response(data, message="Customer updated successfully")


@router.delete("/me", response_model=APIResponse[None], status_code=status.HTTP_200_OK)
def delete_me(customer: CurrentCustomer, db: DbSession) -> APIResponse[None]:
    CustomerService(db).delete_me(customer, actor_id=customer.user_id)
    return success_response(message="Customer profile deleted successfully")


@router.get("/me/dashboard", response_model=APIResponse[DashboardResponse])
def dashboard(customer: CurrentCustomer, db: DbSession) -> APIResponse[DashboardResponse]:
    data = CustomerService(db).dashboard(customer)
    return success_response(data, message="Dashboard fetched successfully")
