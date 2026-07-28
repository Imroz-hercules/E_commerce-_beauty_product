import { ROUTES } from './routes'

export interface NavItem {
  label: string
  href: string
}

export interface AdminNavGroup {
  label: string
  items: NavItem[]
}

export const MAIN_NAVIGATION: NavItem[] = [
  { label: 'Shop All', href: ROUTES.PRODUCTS },
  { label: 'Categories', href: ROUTES.CATEGORIES },
  { label: 'About Us', href: ROUTES.ABOUT },
  { label: 'Contact Us', href: ROUTES.CONTACT },
]

/** Flat list kept for backwards compatibility */
export const ADMIN_NAVIGATION: NavItem[] = [
  { label: 'Dashboard', href: ROUTES.ADMIN_DASHBOARD },
  { label: 'Products', href: ROUTES.ADMIN_PRODUCTS },
  { label: 'Categories', href: ROUTES.ADMIN_CATEGORIES },
  { label: 'Brands', href: ROUTES.ADMIN_BRANDS },
  { label: 'Inventory', href: ROUTES.ADMIN_INVENTORY },
  { label: 'Orders', href: ROUTES.ADMIN_ORDERS },
  { label: 'Customers', href: ROUTES.ADMIN_CUSTOMERS },
  { label: 'Reviews', href: ROUTES.ADMIN_REVIEWS },
  { label: 'Coupons', href: ROUTES.ADMIN_COUPONS },
  { label: 'Banners', href: ROUTES.ADMIN_BANNERS },
  { label: 'Reports', href: ROUTES.ADMIN_REPORTS },
  { label: 'Users', href: ROUTES.ADMIN_USERS },
  { label: 'Roles', href: ROUTES.ADMIN_ROLES },
  { label: 'Permissions', href: ROUTES.ADMIN_PERMISSIONS },
  { label: 'Settings', href: ROUTES.ADMIN_SETTINGS },
]

export const ADMIN_NAV_GROUPS: AdminNavGroup[] = [
  {
    label: 'Overview',
    items: [{ label: 'Dashboard', href: ROUTES.ADMIN_DASHBOARD }],
  },
  {
    label: 'Sales',
    items: [
      { label: 'POS Billing', href: ROUTES.ADMIN_BILLING_POS },
      { label: 'Quick Payment', href: ROUTES.ADMIN_BILLING_QUICK },
      { label: 'Sales History', href: ROUTES.ADMIN_BILLING_HISTORY },
      { label: 'Returns', href: ROUTES.ADMIN_BILLING_RETURNS },
    ],
  },
  {
    label: 'Catalog',
    items: [
      { label: 'Products', href: ROUTES.ADMIN_PRODUCTS },
      { label: 'Categories', href: ROUTES.ADMIN_CATEGORIES },
      { label: 'Brands', href: ROUTES.ADMIN_BRANDS },
      { label: 'Inventory', href: ROUTES.ADMIN_INVENTORY },
    ],
  },
  {
    label: 'Commerce',
    items: [
      { label: 'Orders', href: ROUTES.ADMIN_ORDERS },
      { label: 'Customers', href: ROUTES.ADMIN_CUSTOMERS },
      { label: 'Reviews', href: ROUTES.ADMIN_REVIEWS },
    ],
  },
  {
    label: 'Marketing',
    items: [
      { label: 'Coupons', href: ROUTES.ADMIN_COUPONS },
      { label: 'Banners', href: ROUTES.ADMIN_BANNERS },
    ],
  },
  {
    label: 'Insights',
    items: [{ label: 'Reports', href: ROUTES.ADMIN_REPORTS }],
  },
  {
    label: 'System',
    items: [
      { label: 'Users', href: ROUTES.ADMIN_USERS },
      { label: 'Roles', href: ROUTES.ADMIN_ROLES },
      { label: 'Permissions', href: ROUTES.ADMIN_PERMISSIONS },
      { label: 'Settings', href: ROUTES.ADMIN_SETTINGS },
    ],
  },
]

export const CUSTOMER_NAVIGATION: NavItem[] = [
  { label: 'Profile', href: ROUTES.PROFILE },
  { label: 'Orders', href: ROUTES.ORDERS },
  { label: 'Wishlist', href: ROUTES.WISHLIST },
  { label: 'Cart', href: ROUTES.CART },
]
