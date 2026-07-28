# Smart Billing Module — Implementation Plan

> **For agentic workers:** Execute task-by-task. Spec: `docs/superpowers/specs/2026-07-27-smart-billing-module-design.md`

**Goal:** Ship Admin Smart Billing (POS, Quick Payment, Sales History, Returns) on unified orders/payments.

**Architecture:** Extend `orders`/`payments`/`order_items`/`products`; add `sales_returns` + `sales_return_items`; admin API under `/api/v1/admin/billing`; frontend `src/features/admin/billing`.

**Tech Stack:** FastAPI, SQLAlchemy, Alembic, Razorpay, React, TanStack Query, Tailwind admin kit.

**Branch:** `feature/smart-billing`

---

### Task 1: Schema + enums + permissions
### Task 2: Billing services (GST lines, cash sale, walk-in, stock)
### Task 3: Billing API router
### Task 4: UPI QR + poll + webhook stock for POS
### Task 5: Quick Payment + Sales History APIs
### Task 6: Returns API
### Task 7: Frontend nav + routes + shells
### Task 8: POS UI + cart + cash/UPI
### Task 9: Quick Payment + History + Returns UI
### Task 10: Invoice print view

See design doc for full field lists and flows.
