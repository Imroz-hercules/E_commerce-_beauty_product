import { createBrowserRouter, Navigate } from 'react-router-dom'
import { ROUTES } from '@/constants'
import { MainLayout } from '@/layouts/MainLayout'
import { AuthLayout } from '@/layouts/AuthLayout'
import { AdminLayout } from '@/layouts/AdminLayout'
import { PublicRoute, PrivateRoute, AdminRoute, GuestRoute } from '@/routes/guards'
import {
  HomePage,
  ProductsPage,
  ProductDetailsPage,
  CategoriesPage,
  CategoryPage,
  BrandPage,
  SearchPage,
  AboutPage,
  ContactPage,
  PrivacyPolicyPage,
  TermsPage,
  NotFoundPage,
} from '@/pages/public'
import {
  LoginPage,
  RegisterPage,
  ForgotPasswordPage,
  ResetPasswordPage,
  VerifyEmailPage,
  VerifyOtpPage,
  AccountCreatedPage,
  SessionExpiredPage,
  ForbiddenPage,
} from '@/pages/auth'
import {
  ProfilePage,
  ProfileEditPage,
  OrdersPage,
  OrderDetailsPage,
  WishlistPage,
  CartPage,
  CheckoutPage,
  PaymentSuccessPage,
  PaymentFailedPage,
} from '@/pages/customer'
import {
  DashboardPage,
  AdminProductsPage,
  ProductCreatePage,
  ProductEditPage,
  AdminCategoriesPage,
  AdminBrandsPage,
  AdminInventoryPage,
  AdminOrdersPage,
  AdminOrderDetailsPage,
  AdminCustomersPage,
  AdminReviewsPage,
  AdminCouponsPage,
  AdminBannersPage,
  AdminSettingsPage,
  AdminReportsPage,
  AdminUsersPage,
  AdminRolesPage,
  AdminPermissionsPage,
} from '@/pages/admin'

export const router = createBrowserRouter([
  {
    element: <PublicRoute />,
    children: [
      {
        element: <MainLayout />,
        children: [
          { path: ROUTES.HOME, element: <HomePage /> },
          { path: ROUTES.PRODUCTS, element: <ProductsPage /> },
          { path: ROUTES.PRODUCT_DETAILS, element: <ProductDetailsPage /> },
          { path: ROUTES.CATEGORIES, element: <CategoriesPage /> },
          { path: ROUTES.CATEGORY_DETAILS, element: <CategoryPage /> },
          { path: ROUTES.BRAND_DETAILS, element: <BrandPage /> },
          { path: ROUTES.SEARCH, element: <SearchPage /> },
          { path: ROUTES.ABOUT, element: <AboutPage /> },
          { path: ROUTES.CONTACT, element: <ContactPage /> },
          { path: ROUTES.PRIVACY_POLICY, element: <PrivacyPolicyPage /> },
          { path: ROUTES.TERMS_AND_CONDITIONS, element: <TermsPage /> },
          { path: ROUTES.FORBIDDEN, element: <ForbiddenPage /> },
          { path: ROUTES.NOT_FOUND, element: <NotFoundPage /> },
          { path: '*', element: <NotFoundPage /> },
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
          { path: ROUTES.LOGIN, element: <LoginPage /> },
          { path: ROUTES.REGISTER, element: <RegisterPage /> },
          { path: ROUTES.FORGOT_PASSWORD, element: <ForgotPasswordPage /> },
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
          { path: ROUTES.RESET_PASSWORD, element: <ResetPasswordPage /> },
          { path: ROUTES.VERIFY_EMAIL, element: <VerifyEmailPage /> },
          { path: ROUTES.VERIFY_OTP, element: <VerifyOtpPage /> },
          { path: ROUTES.ACCOUNT_CREATED, element: <AccountCreatedPage /> },
          { path: ROUTES.SESSION_EXPIRED, element: <SessionExpiredPage /> },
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
          { path: ROUTES.PROFILE, element: <ProfilePage /> },
          { path: ROUTES.PROFILE_EDIT, element: <ProfileEditPage /> },
          { path: ROUTES.ORDERS, element: <OrdersPage /> },
          { path: ROUTES.ORDER_DETAILS, element: <OrderDetailsPage /> },
          { path: ROUTES.WISHLIST, element: <WishlistPage /> },
          { path: ROUTES.CART, element: <CartPage /> },
          { path: ROUTES.CHECKOUT, element: <CheckoutPage /> },
          { path: ROUTES.PAYMENT_SUCCESS, element: <PaymentSuccessPage /> },
          { path: ROUTES.PAYMENT_FAILED, element: <PaymentFailedPage /> },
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
          { path: 'dashboard', element: <DashboardPage /> },
          { path: 'products', element: <AdminProductsPage /> },
          { path: 'products/new', element: <ProductCreatePage /> },
          { path: 'products/:id/edit', element: <ProductEditPage /> },
          { path: 'categories', element: <AdminCategoriesPage /> },
          { path: 'brands', element: <AdminBrandsPage /> },
          { path: 'inventory', element: <AdminInventoryPage /> },
          { path: 'orders', element: <AdminOrdersPage /> },
          { path: 'orders/:id', element: <AdminOrderDetailsPage /> },
          { path: 'customers', element: <AdminCustomersPage /> },
          { path: 'reviews', element: <AdminReviewsPage /> },
          { path: 'coupons', element: <AdminCouponsPage /> },
          { path: 'banners', element: <AdminBannersPage /> },
          { path: 'settings', element: <AdminSettingsPage /> },
          { path: 'reports', element: <AdminReportsPage /> },
          { path: 'users', element: <AdminUsersPage /> },
          { path: 'roles', element: <AdminRolesPage /> },
          { path: 'permissions', element: <AdminPermissionsPage /> },
        ],
      },
    ],
  },
])
