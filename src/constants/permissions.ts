export const PERMISSIONS = {
  PRODUCTS_READ: 'products:read',
  PRODUCTS_WRITE: 'products:write',
  ORDERS_READ: 'orders:read',
  ORDERS_WRITE: 'orders:write',
  USERS_READ: 'users:read',
  USERS_WRITE: 'users:write',
  ADMIN_ACCESS: 'admin:access',
} as const

export type Permission = (typeof PERMISSIONS)[keyof typeof PERMISSIONS]
