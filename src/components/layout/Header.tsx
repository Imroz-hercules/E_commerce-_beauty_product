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
    setIsMobileOpen(false)
  }

  const iconBtn =
    'relative inline-flex h-10 w-10 items-center justify-center text-text transition-opacity hover:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary'

  return (
    <header className="sticky top-0 z-[var(--z-sticky)] border-b border-border/70 bg-background">
      <Container className="relative flex h-14 items-center gap-2 sm:h-16 md:h-[4.5rem] md:gap-4">
        {/* Left: mobile menu + desktop nav */}
        <div className="flex shrink-0 items-center justify-start gap-1">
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
          className="font-display shrink-0 text-[1.2rem] font-medium tracking-[-0.02em] text-text sm:text-xl md:absolute md:left-1/2 md:top-1/2 md:-translate-x-1/2 md:-translate-y-1/2 md:text-[1.75rem]"
        >
          {APP_NAME}
        </Link>

        {/* Right: search + account */}
        <div className="ml-auto flex min-w-0 flex-1 items-center justify-end gap-1 sm:gap-2 md:max-w-md lg:max-w-lg">
          <form onSubmit={submitSearch} className="hidden min-w-0 flex-1 items-center gap-1 sm:flex">
            <div className="relative min-w-0 flex-1">
              <Search
                className="pointer-events-none absolute top-1/2 left-2.5 h-4 w-4 -translate-y-1/2 text-text-muted"
                strokeWidth={1.5}
                aria-hidden
              />
              <Input
                type="search"
                name="q"
                placeholder="Search the collection…"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                aria-label="Search products"
                className="h-9 rounded-none border-border bg-surface pl-8 text-sm"
              />
            </div>
            <Button type="submit" size="sm" className="shrink-0">
              Search
            </Button>
          </form>

          {/* Mobile search — opens /search */}
          <Link
            to={ROUTES.SEARCH}
            className={cn(iconBtn, 'sm:hidden')}
            aria-label="Search products"
          >
            <Search className="h-[1.15rem] w-[1.15rem]" strokeWidth={1.5} />
          </Link>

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

      {/* Mobile drawer */}
      {isMobileOpen ? (
        <div className="border-t border-border bg-background lg:hidden">
          <Container className="max-h-[min(70vh,520px)] space-y-5 overflow-y-auto py-5">
            <form onSubmit={submitSearch} className="flex gap-2 sm:hidden">
              <Input
                type="search"
                name="q"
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
