import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Heart, Menu, Search, ShoppingBag, User, X } from 'lucide-react'
import { APP_NAME, MAIN_NAVIGATION, ROUTES, categoryPath } from '@/constants'
import { appConfig } from '@/config'
import { Container } from '@/components/ui/Container'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { DesktopNavigation } from '@/components/navigation/DesktopNavigation'
import { MobileNavigation } from '@/components/navigation/MobileNavigation'
import { cn } from '@/utils'
import { useCartStore, useWishlistStore, useAuthStore } from '@/store'
import { useCategories } from '@/features/catalog'
import { hasAdminAccess } from '@/utils/authAccess'

const navItems = MAIN_NAVIGATION
const commerceEnabled = appConfig.commerceEnabled

export function Header() {
  const navigate = useNavigate()
  const [isMobileOpen, setIsMobileOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const openMiniCart = useCartStore((state) => state.openMiniCart)
  const cartCount = useCartStore((state) =>
    state.items.reduce((sum, item) => sum + item.quantity, 0),
  )
  const wishlistCount = useWishlistStore((state) => state.items.length)
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated)
  const user = useAuthStore((state) => state.user)
  const logout = useAuthStore((state) => state.logout)
  const showAdmin = hasAdminAccess(user)
  const { data: categoriesData } = useCategories(
    { page_size: 8, active_only: true },
  )
  // Categories only needed when the mobile menu is open
  const categories = isMobileOpen ? (categoriesData?.items ?? []) : []

  useEffect(() => {
    document.body.style.overflow = isMobileOpen ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [isMobileOpen])

  const submitSearch = (event: FormEvent) => {
    event.preventDefault()
    const query = searchQuery.trim()
    navigate(query ? `${ROUTES.SEARCH}?q=${encodeURIComponent(query)}` : ROUTES.SEARCH)
    setSearchOpen(false)
    setIsMobileOpen(false)
  }

  const iconBtn =
    'relative inline-flex h-10 w-10 items-center justify-center text-text transition-opacity hover:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary'

  return (
    <header className="sticky top-0 z-[var(--z-sticky)] border-b border-border/70 bg-background">
      <Container className="relative grid h-14 grid-cols-[1fr_auto_1fr] items-center gap-2 sm:h-16 md:h-[4.5rem]">
        {/* Left: mobile menu + desktop nav */}
        <div className="flex items-center justify-start gap-1">
          <button
            type="button"
            className={cn(iconBtn, 'lg:hidden')}
            aria-label={isMobileOpen ? 'Close menu' : 'Open menu'}
            onClick={() => setIsMobileOpen((open) => !open)}
          >
            {isMobileOpen ? <X className="h-5 w-5" strokeWidth={1.5} /> : <Menu className="h-5 w-5" strokeWidth={1.5} />}
          </button>
          <div className="hidden lg:block">
            <DesktopNavigation items={navItems} />
          </div>
        </div>

        {/* Center logo */}
        <Link
          to={ROUTES.HOME}
          className="font-display justify-self-center text-center text-[1.35rem] font-medium tracking-[-0.02em] text-text sm:text-2xl md:text-[1.75rem]"
        >
          {APP_NAME}
        </Link>

        {/* Right icons */}
        <div className="flex items-center justify-end gap-0 sm:gap-0.5">
          <button
            type="button"
            className={iconBtn}
            aria-label="Search"
            aria-expanded={searchOpen}
            onClick={() => setSearchOpen((open) => !open)}
          >
            <Search className="h-[1.15rem] w-[1.15rem]" strokeWidth={1.5} />
          </button>
          {commerceEnabled ? (
            <>
              <Link
                to={ROUTES.WISHLIST}
                className={cn(iconBtn, 'hidden sm:inline-flex')}
                aria-label={`Wishlist${wishlistCount ? `, ${wishlistCount} items` : ''}`}
              >
                <Heart className="h-[1.15rem] w-[1.15rem]" strokeWidth={1.5} />
                {wishlistCount > 0 ? (
                  <span className="absolute top-1.5 right-1.5 flex h-3.5 min-w-3.5 items-center justify-center bg-primary px-0.5 text-[9px] font-semibold text-white">
                    {wishlistCount}
                  </span>
                ) : null}
              </Link>
              <button
                type="button"
                className={iconBtn}
                aria-label={`Open cart${cartCount ? `, ${cartCount} items` : ''}`}
                onClick={openMiniCart}
              >
                <ShoppingBag className="h-[1.15rem] w-[1.15rem]" strokeWidth={1.5} />
                {cartCount > 0 ? (
                  <span className="absolute top-1.5 right-1.5 flex h-3.5 min-w-3.5 items-center justify-center bg-primary px-0.5 text-[9px] font-semibold text-white">
                    {cartCount}
                  </span>
                ) : null}
              </button>
            </>
          ) : null}
          {isAuthenticated ? (
            <>
              {showAdmin ? (
                <Link
                  to={ROUTES.ADMIN_DASHBOARD}
                  className="ml-1 hidden text-[10px] font-medium tracking-[0.12em] text-text-muted uppercase transition-opacity hover:opacity-60 lg:inline"
                >
                  Admin
                </Link>
              ) : null}
              <Link
                to={ROUTES.PROFILE}
                className={cn(iconBtn, 'hidden sm:inline-flex')}
                aria-label={`Account for ${user?.firstName ?? 'user'}`}
              >
                <User className="h-[1.15rem] w-[1.15rem]" strokeWidth={1.5} />
              </Link>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="hidden !h-8 !px-2 !tracking-normal !normal-case text-[11px] text-text-muted sm:inline-flex"
                onClick={() => void logout()}
              >
                Logout
              </Button>
            </>
          ) : (
            <Link to={ROUTES.LOGIN} className={cn(iconBtn, 'hidden sm:inline-flex')} aria-label="Login">
              <User className="h-[1.15rem] w-[1.15rem]" strokeWidth={1.5} />
            </Link>
          )}
        </div>
      </Container>

      {/* Expandable search */}
      {searchOpen ? (
        <div className="border-t border-border/70 bg-background">
          <Container className="py-3">
            <form onSubmit={submitSearch} className="flex gap-2">
              <Input
                type="search"
                name="q"
                autoFocus
                placeholder="Search the collection…"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                aria-label="Search products"
                className="rounded-none border-border bg-surface"
              />
              <Button type="submit" size="sm">
                Search
              </Button>
            </form>
          </Container>
        </div>
      ) : null}

      {/* Mobile drawer */}
      {isMobileOpen ? (
        <div className="border-t border-border bg-background lg:hidden">
          <Container className="max-h-[min(70vh,520px)] space-y-5 overflow-y-auto py-5">
            <MobileNavigation items={navItems} onNavigate={() => setIsMobileOpen(false)} />
            <div className="flex flex-wrap gap-3 border-t border-border/70 pt-4 sm:hidden">
              {commerceEnabled ? (
                <Link
                  to={ROUTES.WISHLIST}
                  onClick={() => setIsMobileOpen(false)}
                  className="text-sm text-text-muted"
                >
                  Wishlist
                </Link>
              ) : null}
              <Link
                to={isAuthenticated ? ROUTES.PROFILE : ROUTES.LOGIN}
                onClick={() => setIsMobileOpen(false)}
                className="text-sm text-text-muted"
              >
                {isAuthenticated ? 'Account' : 'Sign in'}
              </Link>
              {isAuthenticated && showAdmin ? (
                <Link
                  to={ROUTES.ADMIN_DASHBOARD}
                  onClick={() => setIsMobileOpen(false)}
                  className="text-sm text-text-muted"
                >
                  Admin
                </Link>
              ) : null}
            </div>
            {categories.length ? (
              <div>
                <p className="mb-2 text-[11px] font-medium tracking-[0.16em] text-text-muted uppercase">
                  Categories
                </p>
                <div className="grid grid-cols-2 gap-1">
                  {categories.map((category) => (
                    <Link
                      key={category.id}
                      to={categoryPath(category.slug)}
                      onClick={() => setIsMobileOpen(false)}
                      className="px-1 py-2.5 text-sm text-text-muted hover:text-text"
                    >
                      {category.name}
                    </Link>
                  ))}
                </div>
              </div>
            ) : null}
          </Container>
        </div>
      ) : null}
    </header>
  )
}
