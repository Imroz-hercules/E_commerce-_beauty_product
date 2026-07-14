# Phase 12 – Customer, Cart & Order Management (approved design)

Date: 2026-07-13

## Identity
- JWT → User; lazy `ensure_customer(user)` → Customer + `customer_number` (CUS-######)
- Dependencies: `CurrentUser` → `CurrentCustomer` (ensure) → `CurrentCustomerOr404` (existing only)

## Commerce config
- `MAX_CART_ITEM_QUANTITY=10`, free shipping ≥999, standard shipping 49, currency INR

## Orders
- Sequential `ORD-YYYYMMDD-######` / `INV-YYYYMMDD-######`
- Cancel: pending|confirmed only; reserve/release inventory + timeline
- `payment_status=pending`; coupon_code stored unvalidated
- Address JSON snapshots; OrderTimeline + OrderStatusHistory

## Reviews
- Delivered and not returned; one per product; editable while pending
