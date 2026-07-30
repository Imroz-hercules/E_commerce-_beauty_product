import { Suspense, type ReactNode } from 'react'
import { createBrowserRouter, Navigate } from 'react-router-dom'
import { ROUTES } from '@/constants'
import { appConfig } from '@/config'
import { MainLayout } from '@/layouts/MainLayout'
import { AuthLayout } from '@/layouts/AuthLayout'
import { AdminLayout } from '@/layouts/AdminLayout'
import { PublicRoute, PrivateRoute, AdminRoute, GuestRoute } from '@/routes/guards'
import { PageLoader } from '@/components/common/PageLoader'
import { lazyNamed } from '@/utils'

function LazyPage({ children }: { children: ReactNode }) {
  return <Suspense fallback={<PageLoader />}>{children}</Suspense>
}

/* Public storefront — code-split per page */
const HomePage = lazyNamed(() => import('@/pages/public/HomePage'), 'HomePage')
const ProductsPage = lazyNamed(() => import('@/pages/public/ProductsPage'), 'ProductsPage')
const ProductDetailsPage = lazyNamed(
  () => import('@/pages/public/ProductDetailsPage'),
  'ProductDetailsPage',
)
const CategoriesPage = lazyNamed(() => import('@/pages/public/CategoriesPage'), 'CategoriesPage')
const CategoryPage = lazyNamed(() => import('@/pages/public/CategoryPage'), 'CategoryPage')
const BrandPage = lazyNamed(() => import('@/pages/public/BrandPage'), 'BrandPage')
const SearchPage = lazyNamed(() => import('@/pages/public/SearchPage'), 'SearchPage')
const AboutPage = lazyNamed(() => import('@/pages/public/AboutPage'), 'AboutPage')
const ContactPage = lazyNamed(() => import('@/pages/public/ContactPage'), 'ContactPage')
const PrivacyPolicyPage = lazyNamed(
  () => import('@/pages/public/PrivacyPolicyPage'),
  'PrivacyPolicyPage',
)
const TermsPage = lazyNamed(() => import('@/pages/public/TermsPage'), 'TermsPage')
const NotFoundPage = lazyNamed(() => import('@/pages/public/NotFoundPage'), 'NotFoundPage')

/* Auth */
const LoginPage = lazyNamed(() => import('@/pages/auth/LoginPage'), 'LoginPage')
const RegisterPage = lazyNamed(() => import('@/pages/auth/RegisterPage'), 'RegisterPage')
const ForgotPasswordPage = lazyNamed(
  () => import('@/pages/auth/ForgotPasswordPage'),
  'ForgotPasswordPage',
)
const ResetPasswordPage = lazyNamed(
  () => import('@/pages/auth/ResetPasswordPage'),
  'ResetPasswordPage',
)
const VerifyEmailPage = lazyNamed(() => import('@/pages/auth/VerifyEmailPage'), 'VerifyEmailPage')
const VerifyOtpPage = lazyNamed(() => import('@/pages/auth/VerifyOtpPage'), 'VerifyOtpPage')
const AccountCreatedPage = lazyNamed(
  () => import('@/pages/auth/AccountCreatedPage'),
  'AccountCreatedPage',
)
const SessionExpiredPage = lazyNamed(
  () => import('@/pages/auth/SessionExpiredPage'),
  'SessionExpiredPage',
)
const ForbiddenPage = lazyNamed(() => import('@/pages/auth/ForbiddenPage'), 'ForbiddenPage')

/* Customer */
const ProfilePage = lazyNamed(() => import('@/pages/customer/ProfilePage'), 'ProfilePage')
const ProfileEditPage = lazyNamed(() => import('@/pages/customer/ProfileEditPage'), 'ProfileEditPage')
const OrdersPage = lazyNamed(() => import('@/pages/customer/OrdersPage'), 'OrdersPage')
const OrderDetailsPage = lazyNamed(
  () => import('@/pages/customer/OrderDetailsPage'),
  'OrderDetailsPage',
)
const WishlistPage = lazyNamed(() => import('@/pages/customer/WishlistPage'), 'WishlistPage')
const CartPage = lazyNamed(() => import('@/pages/customer/CartPage'), 'CartPage')
const CheckoutPage = lazyNamed(() => import('@/pages/customer/CheckoutPage'), 'CheckoutPage')
const PaymentSuccessPage = lazyNamed(
  () => import('@/pages/customer/PaymentSuccessPage'),
  'PaymentSuccessPage',
)
const PaymentFailedPage = lazyNamed(
  () => import('@/pages/customer/PaymentFailedPage'),
  'PaymentFailedPage',
)

/* Admin */
const DashboardPage = lazyNamed(
  () => import('@/features/admin/dashboard/pages/DashboardPage'),
  'DashboardPage',
)
const AdminProductsPage = lazyNamed(
  () => import('@/features/admin/products/pages/ProductsListPage'),
  'ProductsListPage',
)
const ProductCreatePage = lazyNamed(
  () => import('@/features/admin/products/pages/ProductFormPages'),
  'ProductCreatePage',
)
const ProductEditPage = lazyNamed(
  () => import('@/features/admin/products/pages/ProductFormPages'),
  'ProductEditPage',
)
const AdminCategoriesPage = lazyNamed(
  () => import('@/features/admin/categories/pages/CategoriesPage'),
  'CategoriesPage',
)
const AdminBrandsPage = lazyNamed(
  () => import('@/features/admin/brands/pages/BrandsPage'),
  'BrandsPage',
)
const AdminInventoryPage = lazyNamed(
  () => import('@/features/admin/inventory/pages/InventoryPage'),
  'InventoryPage',
)
const AdminOrdersPage = lazyNamed(
  () => import('@/features/admin/orders/pages/OrdersListPage'),
  'OrdersListPage',
)
const AdminOrderDetailsPage = lazyNamed(
  () => import('@/features/admin/orders/pages/OrderDetailsPage'),
  'OrderDetailsPage',
)
const AdminCustomersPage = lazyNamed(
  () => import('@/features/admin/customers/pages/CustomersPage'),
  'CustomersPage',
)
const AdminReviewsPage = lazyNamed(
  () => import('@/features/admin/reviews/pages/ReviewsPage'),
  'ReviewsPage',
)
const AdminCouponsPage = lazyNamed(
  () => import('@/features/admin/coupons/pages/CouponsPage'),
  'CouponsPage',
)
const AdminBannersPage = lazyNamed(
  () => import('@/features/admin/banners/pages/BannersPage'),
  'BannersPage',
)
const AdminSettingsPage = lazyNamed(
  () => import('@/features/admin/settings/pages/SettingsPage'),
  'SettingsPage',
)
const AdminReportsPage = lazyNamed(
  () => import('@/features/admin/reports/pages/ReportsPage'),
  'ReportsPage',
)
const AdminUsersPage = lazyNamed(
  () => import('@/features/admin/users/pages/UsersListPage'),
  'UsersListPage',
)
const AdminRolesPage = lazyNamed(
  () => import('@/features/admin/users/pages/RolesPage'),
  'RolesPage',
)
const AdminPermissionsPage = lazyNamed(
  () => import('@/features/admin/users/pages/PermissionsPage'),
  'PermissionsPage',
)
const PosBillingPage = lazyNamed(
  () => import('@/features/admin/billing'),
  'PosBillingPage',
)
const SalesHistoryPage = lazyNamed(
  () => import('@/features/admin/billing'),
  'SalesHistoryPage',
)
const ReturnsPage = lazyNamed(
  () => import('@/features/admin/billing'),
  'ReturnsPage',
)

export const router = createBrowserRouter([
  {
    element: <PublicRoute />,
    children: [
      {
        element: <MainLayout />,
        children: [
          {
            path: ROUTES.HOME,
            element: (
              <LazyPage>
                <HomePage />
              </LazyPage>
            ),
          },
          {
            path: ROUTES.PRODUCTS,
            element: (
              <LazyPage>
                <ProductsPage />
              </LazyPage>
            ),
          },
          {
            path: ROUTES.PRODUCT_DETAILS,
            element: (
              <LazyPage>
                <ProductDetailsPage />
              </LazyPage>
            ),
          },
          {
            path: ROUTES.CATEGORIES,
            element: (
              <LazyPage>
                <CategoriesPage />
              </LazyPage>
            ),
          },
          {
            path: ROUTES.CATEGORY_DETAILS,
            element: (
              <LazyPage>
                <CategoryPage />
              </LazyPage>
            ),
          },
          {
            path: ROUTES.BRAND_DETAILS,
            element: (
              <LazyPage>
                <BrandPage />
              </LazyPage>
            ),
          },
          {
            path: ROUTES.SEARCH,
            element: (
              <LazyPage>
                <SearchPage />
              </LazyPage>
            ),
          },
          {
            path: ROUTES.ABOUT,
            element: (
              <LazyPage>
                <AboutPage />
              </LazyPage>
            ),
          },
          {
            path: ROUTES.CONTACT,
            element: (
              <LazyPage>
                <ContactPage />
              </LazyPage>
            ),
          },
          {
            path: ROUTES.PRIVACY_POLICY,
            element: (
              <LazyPage>
                <PrivacyPolicyPage />
              </LazyPage>
            ),
          },
          {
            path: ROUTES.TERMS_AND_CONDITIONS,
            element: (
              <LazyPage>
                <TermsPage />
              </LazyPage>
            ),
          },
          {
            path: ROUTES.FORBIDDEN,
            element: (
              <LazyPage>
                <ForbiddenPage />
              </LazyPage>
            ),
          },
          {
            path: ROUTES.NOT_FOUND,
            element: (
              <LazyPage>
                <NotFoundPage />
              </LazyPage>
            ),
          },
          {
            path: '*',
            element: (
              <LazyPage>
                <NotFoundPage />
              </LazyPage>
            ),
          },
        ],
      },
    ],
  },
  {
    element: <GuestRoute />,
    children: [
      {
        element: <AuthLayout />,
        children: [
          {
            path: ROUTES.LOGIN,
            element: (
              <LazyPage>
                <LoginPage />
              </LazyPage>
            ),
          },
          {
            path: ROUTES.REGISTER,
            element: (
              <LazyPage>
                <RegisterPage />
              </LazyPage>
            ),
          },
          {
            path: ROUTES.FORGOT_PASSWORD,
            element: (
              <LazyPage>
                <ForgotPasswordPage />
              </LazyPage>
            ),
          },
        ],
      },
    ],
  },
  {
    element: <PublicRoute />,
    children: [
      {
        element: <AuthLayout />,
        children: [
          {
            path: ROUTES.RESET_PASSWORD,
            element: (
              <LazyPage>
                <ResetPasswordPage />
              </LazyPage>
            ),
          },
          {
            path: ROUTES.VERIFY_EMAIL,
            element: (
              <LazyPage>
                <VerifyEmailPage />
              </LazyPage>
            ),
          },
          {
            path: ROUTES.VERIFY_OTP,
            element: (
              <LazyPage>
                <VerifyOtpPage />
              </LazyPage>
            ),
          },
          {
            path: ROUTES.ACCOUNT_CREATED,
            element: (
              <LazyPage>
                <AccountCreatedPage />
              </LazyPage>
            ),
          },
          {
            path: ROUTES.SESSION_EXPIRED,
            element: (
              <LazyPage>
                <SessionExpiredPage />
              </LazyPage>
            ),
          },
        ],
      },
    ],
  },
  {
    element: <PrivateRoute />,
    children: [
      {
        element: <MainLayout />,
        children: [
          {
            path: ROUTES.PROFILE,
            element: (
              <LazyPage>
                <ProfilePage />
              </LazyPage>
            ),
          },
          {
            path: ROUTES.PROFILE_EDIT,
            element: (
              <LazyPage>
                <ProfileEditPage />
              </LazyPage>
            ),
          },
          {
            path: ROUTES.ORDERS,
            element: (
              <LazyPage>
                <OrdersPage />
              </LazyPage>
            ),
          },
          {
            path: ROUTES.ORDER_DETAILS,
            element: (
              <LazyPage>
                <OrderDetailsPage />
              </LazyPage>
            ),
          },
          {
            path: ROUTES.WISHLIST,
            element: appConfig.commerceEnabled ? (
              <LazyPage>
                <WishlistPage />
              </LazyPage>
            ) : (
              <Navigate to={ROUTES.HOME} replace />
            ),
          },
          {
            path: ROUTES.CART,
            element: appConfig.commerceEnabled ? (
              <LazyPage>
                <CartPage />
              </LazyPage>
            ) : (
              <Navigate to={ROUTES.HOME} replace />
            ),
          },
          {
            path: ROUTES.CHECKOUT,
            element: appConfig.commerceEnabled ? (
              <LazyPage>
                <CheckoutPage />
              </LazyPage>
            ) : (
              <Navigate to={ROUTES.HOME} replace />
            ),
          },
          {
            path: ROUTES.PAYMENT_SUCCESS,
            element: appConfig.commerceEnabled ? (
              <LazyPage>
                <PaymentSuccessPage />
              </LazyPage>
            ) : (
              <Navigate to={ROUTES.HOME} replace />
            ),
          },
          {
            path: ROUTES.PAYMENT_FAILED,
            element: appConfig.commerceEnabled ? (
              <LazyPage>
                <PaymentFailedPage />
              </LazyPage>
            ) : (
              <Navigate to={ROUTES.HOME} replace />
            ),
          },
        ],
      },
    ],
  },
  {
    element: <AdminRoute />,
    children: [
      {
        path: ROUTES.ADMIN,
        element: <AdminLayout />,
        children: [
          { index: true, element: <Navigate to={ROUTES.ADMIN_DASHBOARD} replace /> },
          {
            path: 'dashboard',
            element: (
              <LazyPage>
                <DashboardPage />
              </LazyPage>
            ),
          },
          {
            path: 'products',
            element: (
              <LazyPage>
                <AdminProductsPage />
              </LazyPage>
            ),
          },
          {
            path: 'products/new',
            element: (
              <LazyPage>
                <ProductCreatePage />
              </LazyPage>
            ),
          },
          {
            path: 'products/:id/edit',
            element: (
              <LazyPage>
                <ProductEditPage />
              </LazyPage>
            ),
          },
          {
            path: 'categories',
            element: (
              <LazyPage>
                <AdminCategoriesPage />
              </LazyPage>
            ),
          },
          {
            path: 'brands',
            element: (
              <LazyPage>
                <AdminBrandsPage />
              </LazyPage>
            ),
          },
          {
            path: 'inventory',
            element: (
              <LazyPage>
                <AdminInventoryPage />
              </LazyPage>
            ),
          },
          {
            path: 'orders',
            element: (
              <LazyPage>
                <AdminOrdersPage />
              </LazyPage>
            ),
          },
          {
            path: 'orders/:id',
            element: (
              <LazyPage>
                <AdminOrderDetailsPage />
              </LazyPage>
            ),
          },
          {
            path: 'customers',
            element: (
              <LazyPage>
                <AdminCustomersPage />
              </LazyPage>
            ),
          },
          {
            path: 'reviews',
            element: (
              <LazyPage>
                <AdminReviewsPage />
              </LazyPage>
            ),
          },
          {
            path: 'coupons',
            element: (
              <LazyPage>
                <AdminCouponsPage />
              </LazyPage>
            ),
          },
          {
            path: 'banners',
            element: (
              <LazyPage>
                <AdminBannersPage />
              </LazyPage>
            ),
          },
          {
            path: 'settings',
            element: (
              <LazyPage>
                <AdminSettingsPage />
              </LazyPage>
            ),
          },
          {
            path: 'reports',
            element: (
              <LazyPage>
                <AdminReportsPage />
              </LazyPage>
            ),
          },
          {
            path: 'users',
            element: (
              <LazyPage>
                <AdminUsersPage />
              </LazyPage>
            ),
          },
          {
            path: 'roles',
            element: (
              <LazyPage>
                <AdminRolesPage />
              </LazyPage>
            ),
          },
          {
            path: 'permissions',
            element: (
              <LazyPage>
                <AdminPermissionsPage />
              </LazyPage>
            ),
          },
          {
            path: 'billing',
            element: <Navigate to={ROUTES.ADMIN_BILLING_POS} replace />,
          },
          {
            path: 'billing/pos',
            element: (
              <LazyPage>
                <PosBillingPage />
              </LazyPage>
            ),
          },
          {
            path: 'billing/quick',
            element: <Navigate to={ROUTES.ADMIN_BILLING_POS} replace />,
          },
          {
            path: 'billing/history',
            element: (
              <LazyPage>
                <SalesHistoryPage />
              </LazyPage>
            ),
          },
          {
            path: 'billing/returns',
            element: (
              <LazyPage>
                <ReturnsPage />
              </LazyPage>
            ),
          },
        ],
      },
    ],
  },
])
