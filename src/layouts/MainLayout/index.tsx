import { Suspense, lazy } from 'react'
import { Outlet } from 'react-router-dom'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'

const MiniCart = lazy(() =>
  import('@/components/cart/MiniCart').then((m) => ({ default: m.MiniCart })),
)

export function MainLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Header />
      <main id="main-content" className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <Suspense fallback={null}>
        <MiniCart />
      </Suspense>
    </div>
  )
}
