"""SQLAlchemy domain models — feature-organized packages."""

from app.db.database import Base
from app.models.auth import Permission, Role, User, role_permissions
from app.models.catalog import Brand, Category, Product, ProductImage
from app.models.customer import Address, Cart, CartItem, Customer, Wishlist
from app.models.inventory import Inventory, InventoryHistory
from app.models.marketing import Banner, Coupon
from app.models.order import (
    Order,
    OrderItem,
    OrderStatusHistory,
    OrderTimeline,
    Payment,
    Refund,
    SalesReturn,
    SalesReturnItem,
    WebhookEvent,
)
from app.models.review import Review
from app.models.system import (
    EmailTemplate,
    Notification,
    RefreshToken,
    SearchQueryLog,
    Session,
    Setting,
)

__all__ = [
    "Address",
    "Banner",
    "Base",
    "Brand",
    "Cart",
    "CartItem",
    "Category",
    "Coupon",
    "Customer",
    "EmailTemplate",
    "Inventory",
    "InventoryHistory",
    "Notification",
    "Order",
    "OrderItem",
    "OrderStatusHistory",
    "OrderTimeline",
    "Payment",
    "Permission",
    "Product",
    "ProductImage",
    "RefreshToken",
    "Refund",
    "Review",
    "Role",
    "SalesReturn",
    "SalesReturnItem",
    "SearchQueryLog",
    "Session",
    "Setting",
    "User",
    "WebhookEvent",
    "Wishlist",
    "role_permissions",
]
