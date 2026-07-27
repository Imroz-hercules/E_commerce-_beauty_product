# Smart Billing Module Design

**Date:** 2026-07-27  
**Status:** Approved  
**Approach:** A — Extend existing `orders` / `payments` (unified ledger)  
**Scope:** Admin Smart Billing — POS product billing, Quick Payment, Sales History (all channels), full Returns. Design only; implementation follows a separate plan.

---

## Goals

Build one **Smart Billing** module in the admin panel that supports:

1. **POS Billing** — product sales with GST, inventory deduction, Cash or UPI (Razorpay QR).
2. **Quick Payment** — collect any amount with a description (no products, no stock change).
3. **Sales History** — unified ledger of POS + Quick Payment + online store orders.
4. **Returns** — full returns for product sales and Quick Payment refunds, with stock restore and GST adjustment where applicable.

Online store, admin catalog, inventory, customers, and billing share the same products, customers, orders, and payments.

## Non-goals (v1)

- Purchase bills / suppliers
- Cash register sessions
- Split payment
- Thermal printer auto-discovery
- E-invoice / e-way bill
- Loyalty points, gift cards, store credit
- Camera barcode scanner (USB + manual entry only)
- Multi-branch / multi-warehouse
- Offline billing mode
- WebSockets for UPI status (polling in v1; WebSockets reserved for later)

---

## Decisions

| Topic | Decision |
|-------|----------|
| Architecture | Extend `orders` + `payments`; do not create a separate bills ledger |
| Sales History | **All channels:** POS, QUICK, ONLINE |
| Returns | **Full v1:** product line returns + Quick amount refunds + GST adjustment |
| UPI confirmation | Razorpay webhook + frontend **polling** |
| GST | Use product `gst_percent`; snapshot on line items; single GST total on bill (CGST/SGST/IGST split deferred) |
| Walk-in | System Walk-in customer so `orders.customer_id` stays required |
| Commerce → Orders | Kept for online fulfillment; Sales History is the unified money/sales view |

---

## 1. Sidebar & routes

Insert **Sales** immediately after **Overview (Dashboard)**:

```text
Overview
└── Dashboard

Sales                          ← NEW
├── POS Billing
├── Quick Payment
├── Sales History
└── Returns

Catalog
├── Products
├── Categories
├── Brands
└── Inventory

Commerce
├── Orders                     ← online fulfillment detail
├── Customers
└── Reviews
...
```

| Screen | Route |
|--------|--------|
| Billing redirect | `/admin/billing` → `/admin/billing/pos` |
| POS Billing | `/admin/billing/pos` |
| Quick Payment | `/admin/billing/quick` |
| Sales History | `/admin/billing/history` |
| Returns | `/admin/billing/returns` |

**In-page tabs** on POS / Quick / History: `POS Billing | Quick Payment | Sales History`.  
**Returns** is sidebar-only (not a top tab).

Wire routes in `src/constants/routes.ts`, `src/constants/navigation.ts` (`ADMIN_NAV_GROUPS`), and `src/routes/index.tsx`. Feature pages live under `src/features/admin/billing/`.

---

## 2. POS Billing (`/admin/billing/pos`)

### Purpose

Customer buys products in-store. Creates `order_type = PRODUCT`, `sales_channel = POS`.

### UI

- Header: “POS Billing” + **New Bill**
- Customer picker (default **Walk-in**)
- Barcode input (autofocus after each add)
- Product search (name / SKU)
- Product cards grid with **Add**
- Cart: Qty · Product · Price · GST% · Total
- Cart actions: increase / decrease / remove; optional line or bill discount
- Totals: Subtotal, GST, Discount, Grand Total
- Payment: **Cash** | **UPI**
- Actions (by mode):
  - **Cash:** **Complete Sale** (commits payment + invoice + stock)
  - **UPI:** **Generate QR** (opens wait modal; no stock until paid)
  - **After paid:** **Generate Invoice** / Print / Download (view existing invoice — not a second sale)

### Cash flow

```text
Select Cash → Complete Sale
  → create paid order + payment (CASH)
  → assign invoice_number
  → deduct stock
  → show success + Print / Download invoice
```

### UPI flow

```text
Select UPI → Generate QR
  → create pending order + Razorpay order/QR
  → QR modal (amount, waiting state, Cancel, Refresh)
  → poll payment status
  → on success: mark paid, invoice, deduct stock, success + Print
  → on cancel/fail: no stock change; cashier may retry QR or switch to Cash
```

Stock is deducted **only after payment is confirmed** (cash complete or UPI paid).

### Customer

- Walk-in (system guest)
- Existing customer (search phone / name)
- Optional quick-create (name + phone)

### GST & invoice (product)

- Each product contributes `gst_percent` (existing field)
- Snapshot `gst_percent`, line `tax_amount`, optional `hsn_code` on `order_items`
- Invoice includes products, GST, qty, price, totals, payment mode, QR reference when UPI
- HSN shown when present on product/line; product `hsn_code` added as nullable column

---

## 3. Quick Payment (`/admin/billing/quick`)

### Purpose

Collect money with no inventory impact. Creates `order_type = QUICK_PAYMENT`, `sales_channel = QUICK`, **zero** `order_items`.

### UI fields

| Field | Rule |
|-------|------|
| Customer | Optional (defaults Walk-in) |
| Description | Required |
| Amount | Required, > 0 |
| Payment | Cash \| UPI |

### Flows

- **Cash:** Receive Payment → paid order + receipt → no stock change
- **UPI:** Generate QR → same poll/webhook path as POS → receipt on success

### Receipt contents

Description, amount, payment mode, invoice/receipt number, payment reference.

---

## 4. Sales History (`/admin/billing/history`)

Unified list of **POS + Quick + Online** orders.

| Column | Source |
|--------|--------|
| Invoice | `invoice_number` |
| Customer | customer name / Walk-in |
| Date | `created_at` |
| Payment Mode | `payments.payment_mode` / provider method |
| Amount | `total` |
| Channel | `sales_channel` (`POS` / `QUICK` / `ONLINE`) |
| Status | order + payment status (Paid / Pending / Refunded / Partially refunded) |
| Actions | View · Print · Refund (navigates to Returns with invoice prefilled) |

**Filters:** date range, channel, payment mode, status, search (invoice / customer / phone).

Online orders already in `orders` appear once backfilled/defaulted to `sales_channel = ONLINE`, `order_type = PRODUCT`.

---

## 5. Returns (`/admin/billing/returns`)

### Workflow

```text
Search invoice/receipt
  → Load sale
  → Select return scope
  → Reason + refund method
  → Confirm
  → Stock / GST / payment adjustment
  → sales_return + refund record
```

### By channel

| Channel | Scope | Stock | GST / money |
|---------|-------|-------|-------------|
| POS (`PRODUCT`) | Line items + qty ≤ sold − already returned | Restore qty | Reverse line GST proportionally; create refund |
| Quick (`QUICK_PAYMENT`) | Full or partial amount (no lines) | None | Amount credit; reverse tax if any recorded |
| Online | Line items + qty (same caps) | Restore qty | Reverse GST; Razorpay refund when original payment was gateway |

### Refund methods

- **Cash** — record cash refund
- **Original / UPI** — Razorpay refund when original payment was UPI/Razorpay; otherwise cash/manual

Partial returns set order payment/return status to **partially refunded**; full to **refunded**.

### Tables

- `sales_returns` — header linked to `orders`, amount, reason, status, optional `refund_id`, `created_by`
- `sales_return_items` — linked to `order_items` + qty + amounts (empty set for Quick amount-only returns)
- Reuse existing `refunds` for money movement

---

## 6. Data model

### `orders` (new / clarified columns)

| Column | Type / values | Notes |
|--------|---------------|--------|
| `order_type` | `PRODUCT` \| `QUICK_PAYMENT` | Online = `PRODUCT` |
| `sales_channel` | `ONLINE` \| `POS` \| `QUICK` | |
| `cashier_id` | UUID FK users, nullable | POS / Quick only |
| `description` | text, nullable | Quick Payment description |
| Existing | invoice_number, subtotal, tax_amount, discount_amount, total, payment_status, status | Unchanged roles |

Migration: backfill existing rows → `order_type = PRODUCT`, `sales_channel = ONLINE`.

### `payments` (new columns)

| Column | Values / notes |
|--------|----------------|
| `payment_mode` | `CASH` \| `UPI` |
| `qr_reference` | Razorpay QR / order reference |
| `upi_transaction_id` | nullable |

Existing Razorpay fields (`provider_*`, status, amount) remain the source of truth for gateway state.

### `order_items` (new columns)

| Column | Notes |
|--------|--------|
| `gst_percent` | Snapshot at sale |
| `hsn_code` | Nullable snapshot |
| `tax_amount` | Line GST amount |

Quick Payment orders have **no** order_items rows.

### `products` (small additions)

| Column | Notes |
|--------|--------|
| `hsn_code` | Nullable (does not exist today) |
| `barcode` | Nullable string — **does not exist today**; required for scan workflow |

### New tables

**`sales_returns`**

- `order_id`, `amount`, `reason`, `status`, `refund_id` (nullable), `created_by`, timestamps

**`sales_return_items`**

- `sales_return_id`, `order_item_id`, `qty`, `line_total`, `tax_reversed`

### Walk-in customer

Ensure a single system customer (e.g. flagged or fixed code `WALKIN`) exists for POS/Quick when no customer is selected.

---

## 7. Payment & UPI

### Cash

Immediate capture: payment row `payment_mode = CASH`, status paid, order paid, then side effects (invoice, stock for PRODUCT).

### UPI (Razorpay QR)

1. Create pending order (+ items for POS).
2. Create Razorpay order / QR; store `qr_reference` / `provider_order_id`.
3. Return QR image/URL to admin UI.
4. Frontend polls `GET .../payments/:id/status` every few seconds.
5. Webhook marks payment paid (idempotent).
6. On paid: invoice + stock deduct (POS only) + UI success state.

QR modal: amount, QR, “Waiting for payment…”, **Cancel**, **Refresh**.  
After success: “Payment Successful”, invoice generated, **Print Invoice**.

### Invoice types

| Type | When | Inventory |
|------|------|-----------|
| Product invoice | POS / online PRODUCT | Yes (POS at pay; online per existing rules) |
| Quick receipt | QUICK_PAYMENT | No |

Formats for v1: on-screen view + printable/PDF A4 (thermal 58/80mm later).

---

## 8. API (admin billing)

Prefix under admin API (exact mount follows existing `api/v1` patterns):

| Method | Path | Purpose |
|--------|------|---------|
| GET | `/admin/billing/products/search` | Barcode / name / SKU search |
| POST | `/admin/billing/pos/sales` | Cash complete sale |
| POST | `/admin/billing/pos/upi/qr` | Pending POS sale + QR |
| POST | `/admin/billing/quick` | Body includes `payment_mode`; cash completes immediately, UPI returns QR payload |
| GET | `/admin/billing/payments/:id/status` | Poll payment |
| POST | `/admin/billing/payments/:id/cancel` | Cancel pending UPI / abandon unpaid draft |
| GET | `/admin/billing/history` | Filtered unified history |
| GET | `/admin/billing/invoices/:orderId` | Invoice/receipt payload |
| POST | `/admin/billing/returns` | Create return |
| GET | `/admin/billing/returns` | List returns |
| GET | `/admin/billing/returns/:id` | Return detail |

Permissions via `require_permission(...)`. Reuse existing Razorpay webhook endpoint with billing-aware capture side effects (stock only when `sales_channel = POS` and not yet deducted).

---

## 9. Permissions

| Permission | Allows |
|------------|--------|
| `billing.pos` | POS Billing |
| `billing.quick` | Quick Payment |
| `billing.history` | Sales History |
| `billing.return` | Create returns / refunds |
| `billing.print` | Print / download invoice & receipt |
| `billing.cancel` | Cancel pending UPI / void unpaid draft |

Default mapping: admin + manager → all; cashier-style role → pos, quick, print; support → history, print.

---

## 10. Frontend structure

```text
src/features/admin/billing/
  pages/
    PosBillingPage.tsx
    QuickPaymentPage.tsx
    SalesHistoryPage.tsx
    ReturnsPage.tsx
  components/
    BillingTabs.tsx
    PosCart.tsx
    ProductPickGrid.tsx
    BarcodeInput.tsx
    QrPaymentModal.tsx
    CustomerPicker.tsx
    ReturnForm.tsx
    InvoicePreview.tsx
  services/
    billingService.ts
  hooks/
    useBillingProducts.ts
    usePaymentStatusPoll.ts
  types/
    billing.ts
```

Reuse `AdminPage`, `AdminCard`, `AdminToolbar`, `AdminTable` / `DataTable`, shared UI (`Button`, `Input`, `Modal`).

---

## 11. Edge cases

| Case | Behavior |
|------|----------|
| Insufficient stock | Block cash complete / refuse to confirm UPI for oversold lines |
| UPI cancel / timeout | Order unpaid; no stock change; retry QR or switch to Cash |
| Double webhook | Idempotent capture (existing payments pattern) |
| Return qty over sold | Reject; max = sold − already returned |
| Walk-in without phone | Allowed |
| Online return after Razorpay pay | Gateway refund when possible |

---

## 12. Success criteria

1. Cashier completes a POS **cash** sale → invoice + stock decreased.
2. Cashier completes POS or Quick **UPI** → QR → paid without manual page refresh → invoice/receipt.
3. Sales History lists POS + Quick + Online with working channel filter.
4. Full return restores stock for product lines and records refund + GST adjustment; Quick return refunds amount without stock.

---

## 13. Implementation order (for later plan)

1. Schema migration + permissions + Sales sidebar/routes shells  
2. Product search / barcode + POS cart UI + GST totals  
3. Cash Complete Sale (invoice + stock)  
4. UPI QR + poll + webhook side effects  
5. Quick Payment (cash + UPI)  
6. Sales History (unified)  
7. Returns (full)  
8. Print / PDF invoice & receipt  

---

## Related existing code

- Admin shell: `AdminLayout`, `Sidebar`, `ADMIN_NAV_GROUPS`
- Orders / payments / refunds models and Razorpay flows
- Product `gst_percent`; GST service currently stub — upgrade for bill totals + snapshots
- Phase 7a deferred GST/Invoices; this module supersedes that deferral for counter billing
