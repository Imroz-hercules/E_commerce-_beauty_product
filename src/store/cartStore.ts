import { create } from 'zustand'
import { STORAGE_KEYS } from '@/constants'
import { customerApi, marketingApi } from '@/api'
import { catalogApi } from '@/api/catalog'
import { useAuthStore } from '@/store/authStore'
import { toast } from '@/store/toastStore'
import type { CartLine, Coupon } from '@/types'

interface PersistedCart {
  items: CartLine[]
  savedForLater: CartLine[]
}

interface CartState {
  items: CartLine[]
  savedForLater: CartLine[]
  isMiniCartOpen: boolean
  couponCode: string
  appliedCoupon: Coupon | null
  couponError: string | null
  couponSuccess: string | null
  syncing: boolean
  openMiniCart: () => void
  closeMiniCart: () => void
  toggleMiniCart: () => void
  addItem: (
    slug: string,
    quantity?: number,
    meta?: Partial<CartLine>,
  ) => Promise<void>
  removeItem: (slug: string) => Promise<void>
  updateQuantity: (slug: string, quantity: number) => Promise<void>
  saveForLater: (slug: string) => void
  moveSavedToCart: (slug: string) => Promise<void>
  removeSaved: (slug: string) => void
  setCouponCode: (code: string) => void
  applyCoupon: (codeOverride?: string) => Promise<void>
  clearCoupon: () => void
  clearCart: () => Promise<void>
  hydrateFromApi: () => Promise<void>
}

function readCart(): PersistedCart {
  if (typeof window === 'undefined') {
    return { items: [], savedForLater: [] }
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.CART)
    if (!raw) return { items: [], savedForLater: [] }
    const parsed = JSON.parse(raw) as PersistedCart
    return {
      items: Array.isArray(parsed.items) ? parsed.items : [],
      savedForLater: Array.isArray(parsed.savedForLater) ? parsed.savedForLater : [],
    }
  } catch {
    return { items: [], savedForLater: [] }
  }
}

function persistCart(items: CartLine[], savedForLater: CartLine[]) {
  if (typeof window === 'undefined') return
  window.localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify({ items, savedForLater }))
}

function isAuthenticated() {
  return useAuthStore.getState().isAuthenticated
}

async function resolveProductId(slug: string, productId?: string): Promise<string | undefined> {
  if (productId) return productId
  try {
    const product = await catalogApi.getProductBySlug(slug)
    return product.id
  } catch {
    return undefined
  }
}

function mapApiCartToLines(
  cart: Awaited<ReturnType<typeof customerApi.getCart>>,
): CartLine[] {
  return cart.items.map((item) => ({
    cartItemId: item.id,
    productId: item.productId,
    slug: item.product?.slug ?? item.productId,
    quantity: item.quantity,
    name: item.product?.name,
    price: item.unitPrice || item.product?.price,
    thumbnail: item.product?.thumbnailUrl,
    gstPercentage: item.product?.gstPercent,
  }))
}

const initial = readCart()

export const useCartStore = create<CartState>((set, get) => ({
  items: initial.items,
  savedForLater: initial.savedForLater,
  isMiniCartOpen: false,
  couponCode: '',
  appliedCoupon: null,
  couponError: null,
  couponSuccess: null,
  syncing: false,

  openMiniCart: () => set({ isMiniCartOpen: true }),
  closeMiniCart: () => set({ isMiniCartOpen: false }),
  toggleMiniCart: () => set((state) => ({ isMiniCartOpen: !state.isMiniCartOpen })),

  hydrateFromApi: async () => {
    if (!isAuthenticated()) return
    try {
      set({ syncing: true })
      const cart = await customerApi.getCart()
      const items = mapApiCartToLines(cart)
      persistCart(items, get().savedForLater)
      set({ items, syncing: false })
    } catch {
      set({ syncing: false })
    }
  },

  addItem: async (slug, quantity = 1, meta = {}) => {
    const { items, savedForLater } = get()

    if (isAuthenticated()) {
      try {
        const productId = await resolveProductId(slug, meta.productId)
        if (!productId) {
          toast({ title: 'Could not add product to cart', variant: 'danger' })
          return
        }
        const cart = await customerApi.addCartItem(productId, quantity)
        const nextItems = mapApiCartToLines(cart)
        const nextSaved = savedForLater.filter((item) => item.slug !== slug)
        persistCart(nextItems, nextSaved)
        set({ items: nextItems, savedForLater: nextSaved, isMiniCartOpen: true })
        return
      } catch (error) {
        toast({
          title: error instanceof Error ? error.message : 'Failed to add to cart',
          variant: 'danger',
        })
        return
      }
    }

    const existing = items.find((item) => item.slug === slug)
    const nextItems = existing
      ? items.map((item) =>
          item.slug === slug
            ? { ...item, ...meta, quantity: Math.min(99, item.quantity + quantity) }
            : item,
        )
      : [...items, { slug, quantity, ...meta }]
    const nextSaved = savedForLater.filter((item) => item.slug !== slug)
    persistCart(nextItems, nextSaved)
    set({ items: nextItems, savedForLater: nextSaved, isMiniCartOpen: true })
  },

  removeItem: async (slug) => {
    const { items, savedForLater } = get()
    const line = items.find((item) => item.slug === slug)

    if (isAuthenticated() && line?.cartItemId) {
      try {
        const cart = await customerApi.removeCartItem(line.cartItemId)
        const nextItems = mapApiCartToLines(cart)
        persistCart(nextItems, savedForLater)
        set({ items: nextItems })
        return
      } catch (error) {
        toast({
          title: error instanceof Error ? error.message : 'Failed to remove item',
          variant: 'danger',
        })
        return
      }
    }

    const nextItems = items.filter((item) => item.slug !== slug)
    persistCart(nextItems, savedForLater)
    set({ items: nextItems })
  },

  updateQuantity: async (slug, quantity) => {
    const { items, savedForLater } = get()
    const safeQty = Math.max(1, Math.min(99, quantity))
    const line = items.find((item) => item.slug === slug)

    if (isAuthenticated() && line?.cartItemId) {
      try {
        const cart = await customerApi.updateCartItem(line.cartItemId, safeQty)
        const nextItems = mapApiCartToLines(cart)
        persistCart(nextItems, savedForLater)
        set({ items: nextItems })
        return
      } catch (error) {
        toast({
          title: error instanceof Error ? error.message : 'Failed to update quantity',
          variant: 'danger',
        })
        return
      }
    }

    const nextItems = items.map((item) =>
      item.slug === slug ? { ...item, quantity: safeQty } : item,
    )
    persistCart(nextItems, savedForLater)
    set({ items: nextItems })
  },

  saveForLater: (slug) => {
    const { items, savedForLater } = get()
    const line = items.find((item) => item.slug === slug)
    if (!line) return
    void get().removeItem(slug)
    const nextSaved = [line, ...savedForLater.filter((item) => item.slug !== slug)]
    persistCart(
      get().items.filter((item) => item.slug !== slug),
      nextSaved,
    )
    set({ savedForLater: nextSaved })
  },

  moveSavedToCart: async (slug) => {
    const { savedForLater } = get()
    const line = savedForLater.find((item) => item.slug === slug)
    if (!line) return
    const nextSaved = savedForLater.filter((item) => item.slug !== slug)
    persistCart(get().items, nextSaved)
    set({ savedForLater: nextSaved })
    await get().addItem(slug, line.quantity, line)
  },

  removeSaved: (slug) => {
    const { items, savedForLater } = get()
    const nextSaved = savedForLater.filter((item) => item.slug !== slug)
    persistCart(items, nextSaved)
    set({ savedForLater: nextSaved })
  },

  setCouponCode: (code) => set({ couponCode: code, couponError: null, couponSuccess: null }),

  applyCoupon: async (codeOverride) => {
    const code = (codeOverride ?? get().couponCode).trim().toUpperCase()
    if (!code) {
      set({ couponError: 'Enter a coupon code', couponSuccess: null, appliedCoupon: null })
      return
    }

    if (isAuthenticated()) {
      try {
        const subtotal = get().items.reduce(
          (sum, item) => sum + (item.price ?? 0) * item.quantity,
          0,
        )
        const result = await marketingApi.validateCoupon({ code, subtotal })
        if (!result || !result.valid) {
          set({
            appliedCoupon: null,
            couponError: String(result?.message || result?.reason || 'Invalid coupon'),
            couponSuccess: null,
          })
          return
        }
        set({
          appliedCoupon: {
            code,
            type: 'fixed',
            value: Number(result.discount ?? 0),
            description: String(result.message ?? 'Coupon applied'),
          },
          couponError: null,
          couponSuccess: `${code} applied`,
          couponCode: code,
        })
        return
      } catch (error) {
        set({
          appliedCoupon: null,
          couponError: error instanceof Error ? error.message : 'Invalid coupon',
          couponSuccess: null,
        })
        return
      }
    }

    set({
      appliedCoupon: null,
      couponError: 'Sign in to apply coupons',
      couponSuccess: null,
    })
  },

  clearCoupon: () =>
    set({
      appliedCoupon: null,
      couponCode: '',
      couponError: null,
      couponSuccess: null,
    }),

  clearCart: async () => {
    if (isAuthenticated()) {
      try {
        await customerApi.clearCart()
      } catch {
        // still clear local
      }
    }
    persistCart([], get().savedForLater)
    set({ items: [] })
  },
}))
