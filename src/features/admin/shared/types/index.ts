/** Shared admin domain types for Phase 7a */

export type AdminEntityStatus = 'active' | 'inactive' | 'draft' | 'archived'

export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'processing'
  | 'packed'
  | 'shipped'
  | 'delivered'
  | 'cancelled'
  | 'returned'
  | 'refunded'

export type ProductStatus = 'active' | 'draft' | 'archived'

export type ReviewModerationStatus = 'pending' | 'approved' | 'rejected'

export type CustomerStatus = 'active' | 'inactive' | 'blocked'

export type BannerType = 'homepage' | 'category' | 'popup' | 'offer'

export type AdminRoleId = 'admin' | 'manager' | 'inventory' | 'marketing' | 'support'

export interface AdminProduct {
  id: string
  slug: string
  name: string
  brand: string
  brandId: string
  category: string
  categoryId: string
  description: string
  shortDescription: string
  price: number
  mrp: number
  discount: number
  gstPercentage: number
  stock: number
  lowStockThreshold: number
  sku: string
  images: string[]
  thumbnail: string
  tags: string[]
  status: ProductStatus
  featured: boolean
  bestSeller: boolean
  newArrival: boolean
  seoTitle: string
  seoDescription: string
  weightGrams: number
  createdAt: string
  updatedAt: string
}

export interface AdminCategory {
  id: string
  name: string
  slug: string
  parentId: string | null
  description: string
  image: string
  icon: string
  status: AdminEntityStatus
  seoTitle: string
  seoDescription: string
  productCount: number
  createdAt: string
}

export interface AdminBrand {
  id: string
  name: string
  slug: string
  logo: string
  description: string
  status: AdminEntityStatus
  productCount: number
  createdAt: string
}

export interface AdminOrderItem {
  productId: string
  name: string
  sku: string
  quantity: number
  price: number
  thumbnail: string
}

export interface AdminOrderTimelineEvent {
  id: string
  status: OrderStatus
  label: string
  at: string
  note?: string
}

export interface AdminOrder {
  id: string
  orderNumber: string
  customerId: string
  customerName: string
  customerEmail: string
  status: OrderStatus
  items: AdminOrderItem[]
  subtotal: number
  shipping: number
  tax: number
  discount: number
  total: number
  paymentMethod: string
  shippingAddress: string
  timeline: AdminOrderTimelineEvent[]
  createdAt: string
  updatedAt: string
}

export interface AdminCustomer {
  id: string
  firstName: string
  lastName: string
  email: string
  mobile: string
  status: CustomerStatus
  totalOrders: number
  lifetimeSpend: number
  joinedDate: string
  lastLogin: string
  avatar: string
  city: string
}

export interface AdminReview {
  id: string
  productId: string
  productName: string
  customerName: string
  rating: number
  title: string
  body: string
  status: ReviewModerationStatus
  reply: string
  createdAt: string
}

export interface AdminCoupon {
  id: string
  code: string
  type: 'percent' | 'fixed'
  value: number
  usageLimit: number
  usageCount: number
  minOrder: number
  status: AdminEntityStatus
  startsAt: string
  expiresAt: string
  description: string
}

export interface AdminBanner {
  id: string
  title: string
  type: BannerType
  image: string
  href: string
  status: AdminEntityStatus
  sortOrder: number
  startsAt: string
  endsAt: string
}

export interface InventoryRow {
  id: string
  productId: string
  productName: string
  sku: string
  stock: number
  reserved: number
  available: number
  lowStockThreshold: number
  status: 'in_stock' | 'low_stock' | 'out_of_stock'
  updatedAt: string
}

export interface StockHistoryEntry {
  id: string
  productId: string
  productName: string
  delta: number
  reason: string
  createdAt: string
  createdBy: string
}

export interface AdminPermission {
  id: string
  key: string
  label: string
  module: string
  description?: string
}

export interface AdminRole {
  id: string
  slug: string
  name: string
  description: string
  roleType: string
  permissions: string[]
  userCount: number
}

export interface AdminUser {
  id: string
  firstName: string
  lastName: string
  email: string
  phone?: string
  roleId: string
  roleSlug: string
  roleName: string
  status: AdminEntityStatus | 'suspended' | 'pending'
  lastLogin: string
  createdAt: string
  avatar: string
}

export interface DashboardStat {
  id: string
  label: string
  value: string
  change: string
  trend: 'up' | 'down' | 'flat'
}

export interface ChartPoint {
  label: string
  value: number
}

export interface NamedCount {
  name: string
  value: number
}

export interface AdminSettings {
  general: {
    storeName: string
    currency: string
    timezone: string
    language: string
  }
  store: {
    legalName: string
    gstin: string
    address: string
    supportHours: string
  }
  branding: {
    logoUrl: string
    faviconUrl: string
    primaryColor: string
  }
  email: {
    fromName: string
    fromEmail: string
    orderNotifications: boolean
  }
  social: {
    instagram: string
    facebook: string
    youtube: string
    twitter: string
  }
  seo: {
    defaultTitle: string
    defaultDescription: string
  }
  contact: {
    email: string
    phone: string
    whatsapp: string
  }
  security: {
    twoFactorRequired: boolean
    sessionTimeoutMinutes: number
  }
  appearance: {
    theme: 'light' | 'dark' | 'system'
    densLayout: boolean
  }
}
