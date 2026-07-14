import { create } from 'zustand'
import { STORAGE_KEYS } from '@/constants'
import { customerApi } from '@/api'
import { catalogApi } from '@/api/catalog'
import { useAuthStore } from '@/store/authStore'
import { toast } from '@/store/toastStore'
import type { WishlistLine } from '@/types'

interface WishlistState {
  items: WishlistLine[]
  addItem: (slug: string, meta?: Partial<WishlistLine>) => Promise<void>
  removeItem: (slug: string) => Promise<void>
  toggleItem: (slug: string, meta?: Partial<WishlistLine>) => Promise<void>
  hasItem: (slug: string) => boolean
  clear: () => void
  hydrateFromApi: () => Promise<void>
}

function readWishlist(): WishlistLine[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.WISHLIST)
    if (!raw) return []
    const parsed = JSON.parse(raw) as unknown
    return Array.isArray(parsed) ? (parsed as WishlistLine[]) : []
  } catch {
    return []
  }
}

function persistWishlist(items: WishlistLine[]) {
  if (typeof window === 'undefined') return
  window.localStorage.setItem(STORAGE_KEYS.WISHLIST, JSON.stringify(items))
}

function isAuthenticated() {
  return useAuthStore.getState().isAuthenticated
}

async function resolveProductId(slug: string, productId?: string) {
  if (productId) return productId
  try {
    const product = await catalogApi.getProductBySlug(slug)
    return product.id
  } catch {
    return undefined
  }
}

export const useWishlistStore = create<WishlistState>((set, get) => ({
  items: typeof window === 'undefined' ? [] : readWishlist(),

  hydrateFromApi: async () => {
    if (!isAuthenticated()) return
    try {
      const remote = await customerApi.getWishlist()
      const items: WishlistLine[] = remote.map((item) => ({
        slug: item.product?.slug ?? item.productId,
        productId: item.productId,
        addedAt: item.createdAt,
        name: item.product?.name,
        price: item.product?.price,
        thumbnail: item.product?.thumbnailUrl,
      }))
      persistWishlist(items)
      set({ items })
    } catch {
      // keep local
    }
  },

  addItem: async (slug, meta = {}) => {
    const { items } = get()
    if (items.some((item) => item.slug === slug)) return

    if (isAuthenticated()) {
      try {
        const productId = await resolveProductId(slug, meta.productId)
        if (!productId) {
          toast({ title: 'Could not add to wishlist', variant: 'danger' })
          return
        }
        await customerApi.addWishlistItem(productId)
        await get().hydrateFromApi()
        return
      } catch (error) {
        toast({
          title: error instanceof Error ? error.message : 'Failed to add to wishlist',
          variant: 'danger',
        })
        return
      }
    }

    const next = [
      { slug, addedAt: new Date().toISOString(), ...meta },
      ...items,
    ]
    persistWishlist(next)
    set({ items: next })
  },

  removeItem: async (slug) => {
    const line = get().items.find((item) => item.slug === slug)

    if (isAuthenticated()) {
      try {
        const productId = await resolveProductId(slug, line?.productId)
        if (productId) await customerApi.removeWishlistItem(productId)
      } catch {
        // continue clearing local
      }
    }

    const next = get().items.filter((item) => item.slug !== slug)
    persistWishlist(next)
    set({ items: next })
  },

  toggleItem: async (slug, meta) => {
    const { items, addItem, removeItem } = get()
    if (items.some((item) => item.slug === slug)) await removeItem(slug)
    else await addItem(slug, meta)
  },

  hasItem: (slug) => get().items.some((item) => item.slug === slug),

  clear: () => {
    persistWishlist([])
    set({ items: [] })
  },
}))
