import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Heart, Menu, Search, ShoppingBag, User, X, ChevronDown } from 'lucide-react'
import { APP_NAME, MAIN_NAVIGATION, ROUTES, categoryPath } from '@/constants'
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

export function Header() {
  const navigate = useNavigate()
  const [isMobileOpen, setIsMobileOpen] = useState(false)
  const [isMegaOpen, setIsMegaOpen] = useState(false)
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
  const { data: categoriesData } = useCategories({ page_size: 8, active_only: true })
  const categories = categoriesData?.items ?? []

  useEffect(() => {
    document.body.style.overflow = isMobileOpen ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [isMobileOpen])

  const handleSearch = (event: FormEvent) => {
    event.preventDefault()
    const query = searchQuery.trim()
    navigate(query ? `${ROUTES.SEARCH}?q=${encodeURIComponent(query)}` : ROUTES.SEARCH)
    setIsMobileOpen(false)
  }

  return (
    <header className="sticky top-0 z-[var(--z-sticky)] border-b border-border bg-surface">
      <Container className="flex h-16 items-center gap-3 md:gap-6">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="lg:hidden"
          aria-label={isMobileOpen ? 'Close menu' : 'Open menu'}
          onClick={() => setIsMobileOpen((open) => !open)}
        >
          {isMobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </Button>

        <Link
          to={ROUTES.HOME}
          className="font-display shrink-0 text-xl font-semibold tracking-tight text-primary"
        >
          {APP_NAME}
        </Link>

        <div className="hidden items-center gap-5 lg:flex">
          <DesktopNavigation items={navItems.filter((item) => item.href !== ROUTES.CATEGORIES)} />
          <div
            className="relative"
            onMouseEnter={() => setIsMegaOpen(true)}
            onMouseLeave={() => setIsMegaOpen(false)}
          >
            <button
              type="button"
              className={cn(
                'inline-flex items-center gap-1 text-sm font-medium text-text-muted transition-colors hover:text-primary',
                isMegaOpen && 'text-primary',
              )}
              aria-expanded={isMegaOpen}
              aria-haspopup="true"
            >
              Categories
              <ChevronDown className="h-4 w-4" />
            </button>
            {isMegaOpen ? (
              <div className="absolute top-full left-0 z-[var(--z-dropdown)] w-[min(90vw,720px)] pt-3">
                <div className="border border-border bg-surface p-6 shadow-lg">
                  <p className="mb-4 text-xs font-semibold tracking-wide text-text-muted uppercase">
                    Shop by category
                  </p>
                  <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                    {categories.map((category) => (
                      <Link
                        key={category.id}
                        to={categoryPath(category.slug)}
                        className="group flex flex-col gap-2"
                        onClick={() => setIsMegaOpen(false)}
                      >
                        <div className="aspect-[4/3] overflow-hidden bg-gray-100">
                          <img
                            src={category.image}
                            alt=""
                            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                          />
                        </div>
                        <span className="text-sm font-medium text-text group-hover:text-primary">
                          {category.name}
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        </div>

        <form
          onSubmit={handleSearch}
          className="ml-auto hidden max-w-xs flex-1 md:block lg:max-w-sm"
        >
          <Input
            type="search"
            name="q"
            placeholder="Search products…"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            aria-label="Search products"
          />
        </form>

        <div className="ml-auto flex items-center gap-1 md:ml-0">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="md:hidden"
            aria-label="Search"
            onClick={() => navigate(ROUTES.SEARCH)}
          >
            <Search className="h-5 w-5" />
          </Button>
          <Link
            to={ROUTES.WISHLIST}
            className="relative hidden rounded-md p-2 text-text-muted transition-colors hover:bg-gray-100 hover:text-primary sm:inline-flex"
            aria-label={`Wishlist${wishlistCount ? `, ${wishlistCount} items` : ''}`}
          >
            <Heart className="h-5 w-5" />
            {wishlistCount > 0 ? (
              <span className="absolute top-0.5 right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-semibold text-white">
                {wishlistCount}
              </span>
            ) : null}
          </Link>
          <button
            type="button"
            className="relative rounded-md p-2 text-text-muted transition-colors hover:bg-gray-100 hover:text-primary"
            aria-label={`Open cart${cartCount ? `, ${cartCount} items` : ''}`}
            onClick={openMiniCart}
          >
            <ShoppingBag className="h-5 w-5" />
            {cartCount > 0 ? (
              <span className="absolute top-0.5 right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-semibold text-white">
                {cartCount}
              </span>
            ) : null}
          </button>
          {isAuthenticated ? (
            <div className="relative hidden items-center gap-1 sm:flex">
              {showAdmin ? (
                <Link
                  to={ROUTES.ADMIN_DASHBOARD}
                  className="rounded-md px-2 py-1.5 text-xs font-semibold tracking-wide text-primary uppercase transition-colors hover:bg-gray-100"
                >
                  Admin panel
                </Link>
              ) : null}
              <Link
                to={ROUTES.PROFILE}
                className="rounded-md p-2 text-text-muted transition-colors hover:bg-gray-100 hover:text-primary"
                aria-label={`Account for ${user?.firstName ?? 'user'}`}
              >
                <User className="h-5 w-5" />
              </Link>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="text-xs text-text-muted"
                onClick={() => void logout()}
              >
                Logout
              </Button>
            </div>
          ) : (
            <Link
              to={ROUTES.LOGIN}
              className="hidden rounded-md p-2 text-text-muted transition-colors hover:bg-gray-100 hover:text-primary sm:inline-flex"
              aria-label="Login"
            >
              <User className="h-5 w-5" />
            </Link>
          )}
        </div>
      </Container>

      {isMobileOpen ? (
        <div className="border-t border-border bg-surface lg:hidden">
          <Container className="space-y-4 py-4">
            <form onSubmit={handleSearch}>
              <Input
                type="search"
                name="q"
                placeholder="Search products…"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                aria-label="Search products"
              />
            </form>
            <MobileNavigation items={navItems} onNavigate={() => setIsMobileOpen(false)} />
            {isAuthenticated && showAdmin ? (
              <Link
                to={ROUTES.ADMIN_DASHBOARD}
                onClick={() => setIsMobileOpen(false)}
                className="block rounded-md px-3 py-2 text-sm font-semibold text-primary hover:bg-gray-100"
              >
                Admin dashboard
              </Link>
            ) : null}
            <div>
              <p className="mb-2 px-3 text-xs font-semibold tracking-wide text-text-muted uppercase">
                Categories
              </p>
              <div className="grid grid-cols-2 gap-2">
                {categories.map((category) => (
                  <Link
                    key={category.id}
                    to={categoryPath(category.slug)}
                    onClick={() => setIsMobileOpen(false)}
                    className="rounded-md px-3 py-2 text-sm text-text-muted hover:bg-gray-100 hover:text-primary"
                  >
                    {category.name}
                  </Link>
                ))}
              </div>
            </div>
          </Container>
        </div>
      ) : null}
    </header>
  )
}
