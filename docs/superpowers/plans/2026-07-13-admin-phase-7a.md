# Phase 7a Admin Core Commerce Implementation Plan

> **For agentic workers:** Implement task-by-task. Checkboxes track progress.

**Goal:** Ship a feature-based BeautyStore admin panel (core commerce) with typed mocks, shared DataTable/design system, and Recharts — no backend.

**Architecture:** `src/features/admin/*` modules + `src/features/admin/shared` + `src/mocks/*` TypeScript data. Routes re-export feature pages. Storefront JSON mocks remain untouched.

**Tech Stack:** React 19, TS, Vite, Tailwind v4, RHF+Zod, Zustand (local), Recharts, Lucide, existing UI/toast/dialogs.

---

## Task 1: Foundation — routes, nav, shared kit skeleton

- [ ] Add admin routes for inventory, users, roles, permissions, order details, product create/edit
- [ ] Expand `ADMIN_NAVIGATION` into grouped items (include Inventory, Users, Roles, Permissions)
- [ ] Update Sidebar for groups + new icons; update AdminLayout footer copy
- [ ] Create `features/admin/shared` exports: AdminPage, AdminHeader, AdminCard, AdminToolbar, AdminFilter, AdminEmptyState, AdminDrawer, AdminModal, StatusBadge, StatCard
- [ ] Install/use Recharts chart wrappers: Bar, Line, Area, Pie

## Task 2: DataTable

- [ ] Implement `DataTable` with: sorting, pagination, column visibility, bulk select, CSV export, loading, empty, sticky header, row actions
- [ ] Column resize best-effort (optional CSS min-width)
- [ ] `AdminTable` thin wrapper for consistent admin styling

## Task 3: Typed mocks

- [ ] `src/mocks/catalog/{products,categories,brands}.ts`
- [ ] `src/mocks/orders/orders.ts` with full lifecycle statuses
- [ ] `src/mocks/customers/customers.ts` with spend/orders/login fields
- [ ] `src/mocks/inventory/inventory.ts`
- [ ] `src/mocks/dashboard/dashboard.ts`
- [ ] `src/mocks/marketing/{coupons,banners,reviews}.ts`
- [ ] `src/mocks/reports/reports.ts`
- [ ] `src/mocks/users/{users,roles,permissions}.ts`
- [ ] `src/mocks/settings/settings.ts`

## Task 4: Dashboard feature

- [ ] Services reading dashboard mocks
- [ ] Widgets + charts + recent orders + top products + quick actions
- [ ] Wire `DashboardPage`

## Task 5: Products feature (Shopify-style)

- [ ] Product types, mock service (CRUD in memory)
- [ ] ProductTable via DataTable (required columns)
- [ ] ProductForm multi-section (General, Pricing, Inventory, SEO, Images, Status, Preview)
- [ ] List + create/edit pages; delete/bulk/duplicate/status toggle; import/export placeholders

## Task 6: Categories & Brands

- [ ] CRUD tables + forms (drawer/modal)
- [ ] Status, image/logo, SEO fields on category

## Task 7: Inventory

- [ ] Stock list, low/out of stock filters, adjustment UI, history placeholder from mock

## Task 8: Orders

- [ ] Order list + filters by status
- [ ] Order details: timeline, status update, invoice/packing slip placeholders

## Task 9: Customers, Reviews, Coupons, Banners

- [ ] Customer list with metrics; detail drawer/page
- [ ] Reviews approve/reject/delete + reply placeholder
- [ ] Coupons CRUD
- [ ] Banners CRUD (homepage/category/popup/offer types)

## Task 10: Reports, Settings, Users/RBAC

- [ ] Reports pages composing shared charts + CSV export
- [ ] Settings multi-section form
- [ ] Users / Roles / Permissions management UIs (mock)

## Task 11: Wire + verify

- [ ] Update `src/routes/index.tsx` and `pages/admin` re-exports
- [ ] `npm run build` && `npm run lint` — zero TS errors

---

## Notes

- Prefer in-memory service modules with `let data = [...seed]` for mutations.
- Keep AdminRoute as `role === 'admin'` for panel entry; finer RBAC is display/mock only in 7a.
- Do not remove storefront `src/mock` JSON in this phase.
