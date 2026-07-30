import { useEffect } from 'react'
import { appConfig } from '@/config'
import { ensureAuthHydrated, useAuthStore } from '@/store/authStore'
import { useCartStore } from '@/store/cartStore'
import { useWishlistStore } from '@/store/wishlistStore'

/** Restores auth session and hydrates cart/wishlist from API when signed in. */
export function AuthInitializer() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)
  const hydrated = useAuthStore((s) => s.hydrated)
  const refreshProfile = useAuthStore((s) => s.refreshProfile)

  useEffect(() => {
    ensureAuthHydrated()
  }, [])

  useEffect(() => {
    if (!hydrated || !isAuthenticated) return
    // Re-fetch /auth/me so DB role changes (e.g. promoted to admin) apply without forced re-login.
    void refreshProfile()
    if (appConfig.commerceEnabled) {
      void useCartStore.getState().hydrateFromApi()
      void useWishlistStore.getState().hydrateFromApi()
    }
  }, [hydrated, isAuthenticated, refreshProfile])

  return null
}
