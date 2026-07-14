"""Customer address model."""

from __future__ import annotations

import uuid
from typing import TYPE_CHECKING

from sqlalchemy import Boolean, Enum, ForeignKey, Index, String
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.types import Uuid

from app.models.base import BaseModel
from app.models.enums import AddressType

if TYPE_CHECKING:
    from app.models.customer.customer import Customer


class Address(BaseModel):
    """Customer shipping / billing address."""

    __tablename__ = "addresses"
    __table_args__ = (Index("idx_addresses_customer_id", "customer_id"),)

    customer_id: Mapped[uuid.UUID] = mapped_column(
        Uuid, ForeignKey("customers.id", ondelete="CASCADE"), nullable=False
    )
    label: Mapped[str | None] = mapped_column(String(50), nullable=True)
    address_type: Mapped[AddressType] = mapped_column(
        Enum(AddressType, name="address_type", values_callable=lambda x: [e.value for e in x]),
        nullable=False,
        default=AddressType.SHIPPING,
    )
    full_name: Mapped[str] = mapped_column(String(150), nullable=False)
    phone: Mapped[str | None] = mapped_column(String(30), nullable=True)
    line1: Mapped[str] = mapped_column(String(255), nullable=False)
    line2: Mapped[str | None] = mapped_column(String(255), nullable=True)
    city: Mapped[str] = mapped_column(String(100), nullable=False)
    state: Mapped[str | None] = mapped_column(String(100), nullable=True)
    postal_code: Mapped[str] = mapped_column(String(20), nullable=False)
    country: Mapped[str] = mapped_column(String(100), nullable=False, default="US")
    is_default: Mapped[bool] = mapped_column(Boolean, default=False, server_default="false")

    customer: Mapped[Customer] = relationship(back_populates="addresses")
