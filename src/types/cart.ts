export interface CartLine {
  slug: string
  productId?: string
  quantity: number
  /** Cart line id from backend when synced */
  cartItemId?: string
  name?: string
  price?: number
  mrp?: number
  thumbnail?: string
  gstPercentage?: number
}

export interface Coupon {
  code: string
  type: 'percentage' | 'fixed'
  value: number
  description: string
  minOrder?: number
}

export interface ShippingOption {
  id: string
  label: string
  eta: string
  charge: number
  freeThreshold?: number
}

export interface CartTotals {
  itemCount: number
  totalMrp: number
  discount: number
  subtotal: number
  gst: number
  shipping: number
  couponDiscount: number
  grandTotal: number
}

export interface WishlistLine {
  slug: string
  productId?: string
  addedAt: string
  name?: string
  price?: number
  thumbnail?: string
}
