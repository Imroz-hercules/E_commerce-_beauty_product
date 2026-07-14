# Phase 9 - Database Design

## Objective

Design the complete PostgreSQL database schema for the Beauty Products E-Commerce platform.

This phase defines all database tables, relationships, indexes, constraints, naming conventions, and SQLAlchemy models.

No API implementation.

No business logic.

No authentication.

Only database design and model creation.

---

# Technology

- PostgreSQL 17
- SQLAlchemy 2.0
- Alembic
- FastAPI
- Pydantic

---

# Database Naming Convention

Tables

snake_case

Examples

users

products

categories

order_items

product_images

Columns

snake_case

Examples

created_at

updated_at

product_name

is_active

Foreign Keys

table_id

Examples

user_id

product_id

category_id

Indexes

idx_table_column

Examples

idx_products_name

idx_orders_status

Unique Constraints

uq_table_column

Examples

uq_users_email

Primary Keys

id (UUID)

---

# Common Columns

Every business table must contain

id

created_at

updated_at

created_by

updated_by

is_active

is_deleted

deleted_at

version

Provided by `TimestampMixin`, `SoftDeleteMixin`, `AuditMixin`, and `VersionMixin` in `app/models/mixins.py`, composed into `BaseModel` in `app/models/base.py`.

Association / junction tables may use a lighter structure where noted (`role_permissions`).

---

# Modules

Authentication

Users

Roles

Permissions

Catalog

Categories

Brands

Products

Product Images

Inventory

Inventory History

Customers

Addresses

Wishlist

Cart

Orders

Order Items

Order Status History

Payments

Reviews

Coupons

Banners

Settings

Refresh Tokens

Sessions

---

# Relationships

Users

↓

Roles

↓

Permissions

Products

↓

Categories

↓

Brands

Products

↓

Images

Orders

↓

Order Items

Orders

↓

Payments

Customers

↓

Addresses

Customers

↓

Wishlist

Customers

↓

Cart

Products

↓

Reviews

---

# Feature-Organized Model Layout

```text
app/models/
  base.py
  mixins.py
  enums.py
  auth/
  catalog/
  inventory/
  customer/
  order/
  marketing/
  review/
  system/
```

---

# SQLAlchemy Models

Create models for

User

Role

Permission

Category

Brand

Product

ProductImage

Inventory

InventoryHistory

Customer

Address

Wishlist

Cart / CartItem

Order

OrderItem

OrderStatusHistory

Payment

Review

Coupon

Banner

Setting

RefreshToken

Session

---

# Model Standards

Use SQLAlchemy 2.0 Declarative Mapping.

Use UUID primary keys.

Use timezone-aware timestamps.

Use relationships().

Use ForeignKey constraints.

Use indexes where appropriate.

Use enums for status fields.

---

# Alembic

Initialize Alembic.

Configure metadata.

Create first migration.

Migration should create all tables.

---

# Constraints

Unique

Email

SKU

Coupon Code

Brand Name

Category Slug

Product Slug

Foreign Keys

Cascade delete only where appropriate.

Soft delete for business entities.

---

# Indexes

Product Name

Category

Brand

Order Number

Customer Email

SKU

Status

Created At

---

# Enumerations

UserStatus

ProductStatus

OrderStatus

PaymentStatus

ReviewStatus

CouponType

BannerPosition

RoleType

BannerType (homepage / category / popup / offer)

InventoryAdjustmentType

---

# Deliverables

✅ SQLAlchemy Base

✅ BaseModel mixin

✅ All database models (25 tables)

✅ Relationships

✅ Constraints

✅ Indexes

✅ Enums

✅ Alembic configured (`0002_phase9_initial_schema`)

✅ Migration ready (`alembic upgrade head` or `python scripts/apply_phase9_schema.py`)

No CRUD APIs.

No authentication.

No business logic.

Only database schema.

---

# Tables Created

| Module | Tables |
|--------|--------|
| Auth | `users`, `roles`, `permissions`, `role_permissions` |
| Catalog | `categories`, `brands`, `products`, `product_images` |
| Inventory | `inventory`, `inventory_history` |
| Customer | `customers`, `addresses`, `wishlists`, `carts`, `cart_items` |
| Order | `orders`, `order_items`, `order_status_history`, `payments` |
| Marketing | `coupons`, `banners` |
| Review | `reviews` |
| System | `settings`, `refresh_tokens`, `sessions` |

---

# Apply Migration

Ensure PostgreSQL is running and `beauty_shop` exists, then:

```bash
cd backend
.\.venv\Scripts\activate
alembic upgrade head
```
