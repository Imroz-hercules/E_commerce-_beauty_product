"""Shared PostgreSQL enums for BeautyStore domain models."""

from enum import StrEnum


class UserStatus(StrEnum):
    ACTIVE = "active"
    INACTIVE = "inactive"
    SUSPENDED = "suspended"
    PENDING = "pending"


class RoleType(StrEnum):
    ADMIN = "admin"
    MANAGER = "manager"
    INVENTORY = "inventory"
    MARKETING = "marketing"
    SUPPORT = "support"
    CUSTOMER = "customer"


class ProductStatus(StrEnum):
    DRAFT = "draft"
    ACTIVE = "active"
    INACTIVE = "inactive"
    ARCHIVED = "archived"


class OrderStatus(StrEnum):
    PENDING = "pending"
    CONFIRMED = "confirmed"
    PROCESSING = "processing"
    PACKED = "packed"
    SHIPPED = "shipped"
    DELIVERED = "delivered"
    CANCELLED = "cancelled"
    RETURNED = "returned"
    REFUNDED = "refunded"


class PaymentStatus(StrEnum):
    CREATED = "created"
    PENDING = "pending"
    AUTHORIZED = "authorized"
    CAPTURED = "captured"
    FAILED = "failed"
    CANCELLED = "cancelled"
    REFUNDED = "refunded"
    PARTIALLY_REFUNDED = "partially_refunded"

    # Legacy alias — prefer CAPTURED
    PAID = "captured"


class ReviewStatus(StrEnum):
    PENDING = "pending"
    APPROVED = "approved"
    REJECTED = "rejected"


class CouponType(StrEnum):
    PERCENT = "percent"
    FIXED = "fixed"
    FREE_SHIPPING = "free_shipping"


class BannerPosition(StrEnum):
    HOME_HERO = "home_hero"
    HOME_SECONDARY = "home_secondary"
    CATEGORY = "category"
    POPUP = "popup"
    OFFER = "offer"
    FOOTER = "footer"


class BannerType(StrEnum):
    HOMEPAGE = "homepage"
    CATEGORY = "category"
    POPUP = "popup"
    OFFER = "offer"


class InventoryAdjustmentType(StrEnum):
    RECEIVE = "receive"
    SALE = "sale"
    RETURN = "return"
    ADJUSTMENT = "adjustment"
    DAMAGE = "damage"
    RESERVE = "reserve"
    RELEASE = "release"


class CustomerStatus(StrEnum):
    ACTIVE = "active"
    INACTIVE = "inactive"
    BLOCKED = "blocked"


class AddressType(StrEnum):
    SHIPPING = "shipping"
    BILLING = "billing"
    BOTH = "both"


class InventoryReferenceType(StrEnum):
    ORDER = "order"
    RESTOCK = "restock"
    MANUAL = "manual"
    RETURN = "return"
    CORRECTION = "correction"


class CouponScope(StrEnum):
    STORE = "store"
    PRODUCTS = "products"
    CATEGORIES = "categories"
    BRANDS = "brands"


class NotificationType(StrEnum):
    NEW_ORDER = "new_order"
    ORDER_CANCELLED = "order_cancelled"
    LOW_STOCK = "low_stock"
    COUPON_EXPIRED = "coupon_expired"
    CUSTOMER_REGISTERED = "customer_registered"


class EmailTemplateKey(StrEnum):
    ORDER_CONFIRMATION = "order_confirmation"
    ORDER_CANCELLED = "order_cancelled"
    PASSWORD_RESET = "password_reset"
    WELCOME = "welcome"
    INVOICE = "invoice"


class OrderType(StrEnum):
    PRODUCT = "product"
    QUICK_PAYMENT = "quick_payment"


class SalesChannel(StrEnum):
    ONLINE = "online"
    POS = "pos"
    QUICK = "quick"


class PaymentMode(StrEnum):
    CASH = "cash"
    UPI = "upi"


class SalesReturnStatus(StrEnum):
    PENDING = "pending"
    COMPLETED = "completed"
    CANCELLED = "cancelled"
