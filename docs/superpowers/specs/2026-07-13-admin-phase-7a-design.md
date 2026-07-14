# Phase 7a — Admin Core Commerce Design

**Date:** 2026-07-13  
**Status:** Approved  
**Scope:** Frontend-only admin panel (core commerce). Ops modules deferred to Phase 7b.  
**Post-7a:** Stop frontend; begin FastAPI backend architecture.

---

## Goals

Build a production-ready, feature-based admin panel for BeautyStore that manages catalog, orders, customers, marketing, reports, settings, and RBAC — using typed mock modules (no JSON), reusable admin design system, and zero backend coupling.

## Non-goals (Phase 7b)

Subcategories module, Offers, GST, Invoices, Shipping, Returns, Refunds, Notifications, CMS, Media Library, Audit/Activity logs, deep Admin Profile.

Order statuses **Returned** / **Refunded** exist in the order model now; dedicated Returns/Refunds UIs wait for 7b.

## Architecture

```
src/
  mocks/                          # Typed mock data (arrays/objects)
    dashboard/
    catalog/
    orders/
    customers/
    inventory/
    marketing/                    # coupons, banners, reviews
    reports/
    users/
    settings/
  features/
    admin/
      shared/                     # Design system + DataTable + charts
        components/
        hooks/
        types/
        constants/
        utils/
      dashboard/
      products/
      categories/
      brands/
      inventory/
      orders/
      customers/
      reviews/
      coupons/
      banners/
      reports/
      settings/
      users/
```

Each feature module contains: `components/`, `hooks/`, `types/`, `pages/`, `services/`, `mock/` (re-exports or feature-local helpers), `utils/` as needed.

Pages under `features/admin/*/pages` are wired from `src/routes`. Legacy `src/pages/admin/*` stubs re-export feature pages for compatibility.

Storefront continues using existing `src/mock/*.json` until a later migration. Admin does **not** depend on those JSON files.

## Shared admin design system

| Component | Role |
|-----------|------|
| `AdminPage` | Page shell: title, breadcrumbs, actions |
| `AdminHeader` | Title + description + action slot |
| `AdminCard` | Surface card |
| `AdminToolbar` / `AdminFilter` | Search, filters, bulk actions |
| `AdminTable` → wraps `DataTable` | Feature tables compose this |
| `DataTable` | Sorting, pagination, column visibility, bulk select, export CSV, loading, empty, search/filter hooks, row actions, sticky header; column resize best-effort |
| `AdminForm` / `AdminDrawer` / `AdminModal` | Forms & overlays |
| `AdminEmptyState` | Empty lists |
| `StatCard`, `BarChart`, `LineChart`, `AreaChart`, `PieChart` | Recharts wrappers |
| `StatusBadge` | Entity statuses |

## Domain rules

### Products
Shopify-style multi-section form: General → Pricing → Inventory → SEO → Images → Status → Preview.  
Table columns: Image, Name, Brand, Category, SKU, Stock, Price, Status, Featured, Created Date, Actions.  
Actions: create, edit, delete, bulk delete, duplicate, status toggle, preview, import/export placeholders.

### Orders
Statuses: `pending | confirmed | processing | packed | shipped | delivered | cancelled | returned | refunded`.  
List + details with timeline, status update, print/export placeholders.

### Customers
Fields include: totalOrders, lifetimeSpend, joinedDate, status, lastLogin (+ profile, orders summary).

### Dashboard widgets
Revenue, Orders, Customers, Products, Low Stock, Pending Orders, Top Categories, Top Brands, Revenue Chart, Sales Chart, Order Status Chart, Recent Orders, Top Products, Quick Actions.

### Settings sections
General, Store, Branding, Email, Social, SEO, Contact, Security, Appearance.

### RBAC (mock)
Roles: Admin, Manager, Inventory, Marketing, Support.  
Permissions like `Products.Read`, `Products.Write`, `Orders.Read`, `Orders.Update`, `Reports.Read`, etc. UI shows roles/permissions; enforcement remains mock (AdminRoute still requires `role === 'admin'` for panel access until backend RBAC).

### Reports
Pages compose reusable chart components + export CSV / Excel/print placeholders.

## Tech

- React 19, TypeScript, Vite, Tailwind v4, React Router, Zustand (optional local admin stores), RHF + Zod for forms, Recharts, Lucide, Framer Motion (subtle), existing toast/dialog UI.

## Success criteria

- All Phase 7a modules usable with typed mocks  
- Feature architecture + shared admin kit in place  
- Zero TypeScript errors; clean production build  
- Ready for backend handoff after Phase 7a

## Out of scope

API calls, JWT, database, Razorpay, Docker/deploy.
