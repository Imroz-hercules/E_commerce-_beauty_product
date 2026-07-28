"""RBAC permission keys and default role → permission map."""

from enum import StrEnum


class Permission(StrEnum):
    """Canonical permission identifiers."""

    PRODUCTS_READ = "products.read"
    PRODUCTS_CREATE = "products.create"
    PRODUCTS_UPDATE = "products.update"
    PRODUCTS_DELETE = "products.delete"
    ORDERS_READ = "orders.read"
    ORDERS_UPDATE = "orders.update"
    CUSTOMERS_READ = "customers.read"
    CUSTOMERS_UPDATE = "customers.update"
    REPORTS_READ = "reports.read"
    SETTINGS_UPDATE = "settings.update"
    # Legacy alias kept for any code still referencing settings.write
    SETTINGS_WRITE = "settings.write"
    USERS_MANAGE = "users.manage"
    ROLES_MANAGE = "roles.manage"
    INVENTORY_VIEW = "inventory.view"
    INVENTORY_ADJUST = "inventory.adjust"
    COUPON_READ = "coupon.read"
    COUPON_CREATE = "coupon.create"
    COUPON_UPDATE = "coupon.update"
    COUPON_DELETE = "coupon.delete"
    COUPON_VALIDATE = "coupon.validate"
    MARKETING_READ = "marketing.read"
    MARKETING_WRITE = "marketing.write"
    ANALYTICS_READ = "analytics.read"
    ADMIN_ACCESS = "admin.access"
    BILLING_POS = "billing.pos"
    BILLING_QUICK = "billing.quick"
    BILLING_HISTORY = "billing.history"
    BILLING_RETURN = "billing.return"
    BILLING_PRINT = "billing.print"
    BILLING_CANCEL = "billing.cancel"


ROLE_PERMISSIONS: dict[str, set[str]] = {
    "admin": {p.value for p in Permission},
    "manager": {
        Permission.PRODUCTS_READ,
        Permission.PRODUCTS_CREATE,
        Permission.PRODUCTS_UPDATE,
        Permission.PRODUCTS_DELETE,
        Permission.ORDERS_READ,
        Permission.ORDERS_UPDATE,
        Permission.CUSTOMERS_READ,
        Permission.CUSTOMERS_UPDATE,
        Permission.REPORTS_READ,
        Permission.ANALYTICS_READ,
        Permission.INVENTORY_VIEW,
        Permission.COUPON_READ,
        Permission.ADMIN_ACCESS,
        Permission.BILLING_POS,
        Permission.BILLING_QUICK,
        Permission.BILLING_HISTORY,
        Permission.BILLING_RETURN,
        Permission.BILLING_PRINT,
        Permission.BILLING_CANCEL,
    },
    "inventory": {
        Permission.PRODUCTS_READ,
        Permission.INVENTORY_VIEW,
        Permission.INVENTORY_ADJUST,
        Permission.ORDERS_READ,
        Permission.ADMIN_ACCESS,
    },
    "marketing": {
        Permission.PRODUCTS_READ,
        Permission.MARKETING_READ,
        Permission.MARKETING_WRITE,
        Permission.COUPON_READ,
        Permission.COUPON_CREATE,
        Permission.COUPON_UPDATE,
        Permission.COUPON_DELETE,
        Permission.COUPON_VALIDATE,
        Permission.REPORTS_READ,
        Permission.ADMIN_ACCESS,
    },
    "support": {
        Permission.ORDERS_READ,
        Permission.ORDERS_UPDATE,
        Permission.CUSTOMERS_READ,
        Permission.CUSTOMERS_UPDATE,
        Permission.ADMIN_ACCESS,
        Permission.BILLING_HISTORY,
        Permission.BILLING_PRINT,
    },
    "customer": {
        Permission.PRODUCTS_READ,
        Permission.ORDERS_READ,
    },
}

PERMISSION_LABELS: dict[str, tuple[str, str]] = {
    Permission.PRODUCTS_READ: ("Products Read", "Products"),
    Permission.PRODUCTS_CREATE: ("Products Create", "Products"),
    Permission.PRODUCTS_UPDATE: ("Products Update", "Products"),
    Permission.PRODUCTS_DELETE: ("Products Delete", "Products"),
    Permission.ORDERS_READ: ("Orders Read", "Orders"),
    Permission.ORDERS_UPDATE: ("Orders Update", "Orders"),
    Permission.CUSTOMERS_READ: ("Customers Read", "Customers"),
    Permission.CUSTOMERS_UPDATE: ("Customers Update", "Customers"),
    Permission.REPORTS_READ: ("Reports Read", "Reports"),
    Permission.SETTINGS_UPDATE: ("Settings Update", "Settings"),
    Permission.SETTINGS_WRITE: ("Settings Write (legacy)", "Settings"),
    Permission.USERS_MANAGE: ("Users Manage", "Users"),
    Permission.ROLES_MANAGE: ("Roles Manage", "Roles"),
    Permission.INVENTORY_VIEW: ("Inventory View", "Inventory"),
    Permission.INVENTORY_ADJUST: ("Inventory Adjust", "Inventory"),
    Permission.COUPON_READ: ("Coupon Read", "Coupons"),
    Permission.COUPON_CREATE: ("Coupon Create", "Coupons"),
    Permission.COUPON_UPDATE: ("Coupon Update", "Coupons"),
    Permission.COUPON_DELETE: ("Coupon Delete", "Coupons"),
    Permission.COUPON_VALIDATE: ("Coupon Validate", "Coupons"),
    Permission.MARKETING_READ: ("Marketing Read", "Marketing"),
    Permission.MARKETING_WRITE: ("Marketing Write", "Marketing"),
    Permission.ANALYTICS_READ: ("Analytics Read", "Analytics"),
    Permission.ADMIN_ACCESS: ("Admin Access", "Admin"),
    Permission.BILLING_POS: ("POS Billing", "Billing"),
    Permission.BILLING_QUICK: ("Quick Payment", "Billing"),
    Permission.BILLING_HISTORY: ("Sales History", "Billing"),
    Permission.BILLING_RETURN: ("Create Returns", "Billing"),
    Permission.BILLING_PRINT: ("Print Invoice", "Billing"),
    Permission.BILLING_CANCEL: ("Cancel Payment", "Billing"),
}
