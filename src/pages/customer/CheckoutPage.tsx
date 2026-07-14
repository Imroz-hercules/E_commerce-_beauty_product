import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { PageContainer } from '@/components/common/PageContainer'
import { PageHeader } from '@/components/common/PageHeader'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Spinner } from '@/components/ui/Spinner'
import { ROUTES, orderDetailsPath } from '@/constants'
import { customerApi, paymentsApi, ApiErrorHandler, type Address } from '@/api'
import { QUERY_KEYS } from '@/api/queryKeys'
import { useAuthStore, useCartStore, toast } from '@/store'
import { formatPrice } from '@/utils'
import { appConfig } from '@/config'

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => { open: () => void }
  }
}

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true)
      return
    }
    const script = document.createElement('script')
    script.src = 'https://checkout.razorpay.com/v1/checkout.js'
    script.onload = () => resolve(true)
    script.onerror = () => resolve(false)
    document.body.appendChild(script)
  })
}

export function CheckoutPage() {
  const navigate = useNavigate()
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)
  const user = useAuthStore((s) => s.user)
  const cartItems = useCartStore((s) => s.items)
  const couponCode = useCartStore((s) => s.appliedCoupon?.code)
  const clearCart = useCartStore((s) => s.clearCart)

  const [selectedAddressId, setSelectedAddressId] = useState<string>('')
  const [notes, setNotes] = useState('')
  const [paying, setPaying] = useState(false)
  const [showNewAddress, setShowNewAddress] = useState(false)
  const [newAddress, setNewAddress] = useState({
    full_name: user ? `${user.firstName} ${user.lastName}`.trim() : '',
    phone: user?.mobile ?? '',
    line1: '',
    line2: '',
    city: '',
    state: '',
    postal_code: '',
    country: 'IN',
    is_default: true,
  })

  useEffect(() => {
    if (!isAuthenticated) {
      navigate(ROUTES.LOGIN, { replace: true, state: { from: ROUTES.CHECKOUT } })
    }
  }, [isAuthenticated, navigate])

  const addressesQuery = useQuery({
    queryKey: QUERY_KEYS.customer.addresses,
    queryFn: () => customerApi.listAddresses(),
    enabled: isAuthenticated,
  })

  const summaryQuery = useQuery({
    queryKey: QUERY_KEYS.customer.cartSummary,
    queryFn: () => customerApi.getCartSummary(),
    enabled: isAuthenticated && cartItems.length > 0,
  })

  const addresses = addressesQuery.data ?? []
  const preferredAddressId =
    selectedAddressId ||
    addresses.find((a) => a.isDefault)?.id ||
    addresses[0]?.id ||
    ''

  const createAddress = async () => {
    try {
      const created = await customerApi.createAddress({
        ...newAddress,
        address_type: 'shipping',
      })
      await addressesQuery.refetch()
      setSelectedAddressId(created.id)
      setShowNewAddress(false)
      toast({ title: 'Address saved', variant: 'success' })
    } catch (error) {
      toast({ title: ApiErrorHandler.extractMessage(error), variant: 'danger' })
    }
  }

  const pay = async () => {
    if (!preferredAddressId) {
      toast({ title: 'Select or add a shipping address', variant: 'danger' })
      return
    }
    if (!cartItems.length) {
      toast({ title: 'Your cart is empty', variant: 'danger' })
      return
    }

    setPaying(true)
    try {
      const order = await paymentsApi.createOrder({
        shipping_address_id: preferredAddressId,
        notes: notes || undefined,
        coupon_code: couponCode || undefined,
      })

      const loaded = await loadRazorpayScript()
      if (!loaded || !window.Razorpay) {
        throw new Error('Failed to load Razorpay')
      }

      const key = order.key || appConfig.razorpayKeyId
      const rzp = new window.Razorpay({
        key,
        amount: order.amount,
        currency: order.currency,
        name: appConfig.name,
        description: 'BeautyStore order',
        order_id: order.orderId,
        prefill: {
          name: order.customer.name,
          email: order.customer.email,
          contact: order.customer.phone,
        },
        handler: async (response: {
          razorpay_payment_id: string
          razorpay_order_id: string
          razorpay_signature: string
        }) => {
          try {
            const verified = await paymentsApi.verify({
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_signature: response.razorpay_signature,
              payment_id: order.paymentId,
            })
            await clearCart()
            toast({ title: 'Payment successful', variant: 'success' })
            navigate(orderDetailsPath(verified.order.id), { replace: true })
          } catch (error) {
            toast({ title: ApiErrorHandler.extractMessage(error), variant: 'danger' })
            navigate(ROUTES.PAYMENT_FAILED)
          } finally {
            setPaying(false)
          }
        },
        modal: {
          ondismiss: () => setPaying(false),
        },
      })
      rzp.open()
    } catch (error) {
      setPaying(false)
      toast({ title: ApiErrorHandler.extractMessage(error), variant: 'danger' })
    }
  }

  if (!isAuthenticated) return null

  const summary = summaryQuery.data

  return (
    <div>
      <PageContainer>
        <PageHeader
          title="Checkout"
          description="Confirm address and pay securely with Razorpay."
          breadcrumbs={[
            { label: 'Home', href: ROUTES.HOME },
            { label: 'Cart', href: ROUTES.CART },
            { label: 'Checkout' },
          ]}
        />

        {!cartItems.length ? (
          <div className="space-y-4 py-10 text-center">
            <p className="text-text-muted">Your cart is empty.</p>
            <Link to={ROUTES.PRODUCTS} className="text-primary hover:underline">
              Continue shopping
            </Link>
          </div>
        ) : (
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
            <div className="space-y-6">
              <section className="border border-border p-4">
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="font-display text-lg font-semibold">Shipping address</h2>
                  <Button type="button" variant="outline" size="sm" onClick={() => setShowNewAddress((v) => !v)}>
                    {showNewAddress ? 'Cancel' : 'Add address'}
                  </Button>
                </div>

                {addressesQuery.isLoading ? (
                  <Spinner />
                ) : addresses.length === 0 && !showNewAddress ? (
                  <p className="text-sm text-text-muted">No addresses yet. Add one to continue.</p>
                ) : (
                  <ul className="space-y-3">
                    {addresses.map((address: Address) => (
                      <li key={address.id}>
                        <label className="flex cursor-pointer gap-3 rounded-md border border-border p-3 has-[:checked]:border-primary">
                          <input
                            type="radio"
                            name="address"
                            checked={preferredAddressId === address.id}
                            onChange={() => setSelectedAddressId(address.id)}
                            className="mt-1"
                          />
                          <span className="text-sm">
                            <span className="font-medium text-text">{address.fullName}</span>
                            <br />
                            {address.line1}
                            {address.line2 ? `, ${address.line2}` : ''}
                            <br />
                            {address.city}
                            {address.state ? `, ${address.state}` : ''} {address.postalCode}
                            <br />
                            {address.phone}
                          </span>
                        </label>
                      </li>
                    ))}
                  </ul>
                )}

                {showNewAddress || addresses.length === 0 ? (
                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    <Input
                      label="Full name"
                      value={newAddress.full_name}
                      onChange={(e) => setNewAddress((a) => ({ ...a, full_name: e.target.value }))}
                    />
                    <Input
                      label="Phone"
                      value={newAddress.phone}
                      onChange={(e) => setNewAddress((a) => ({ ...a, phone: e.target.value }))}
                    />
                    <Input
                      label="Address line 1"
                      className="sm:col-span-2"
                      value={newAddress.line1}
                      onChange={(e) => setNewAddress((a) => ({ ...a, line1: e.target.value }))}
                    />
                    <Input
                      label="Address line 2"
                      className="sm:col-span-2"
                      value={newAddress.line2}
                      onChange={(e) => setNewAddress((a) => ({ ...a, line2: e.target.value }))}
                    />
                    <Input
                      label="City"
                      value={newAddress.city}
                      onChange={(e) => setNewAddress((a) => ({ ...a, city: e.target.value }))}
                    />
                    <Input
                      label="State"
                      value={newAddress.state}
                      onChange={(e) => setNewAddress((a) => ({ ...a, state: e.target.value }))}
                    />
                    <Input
                      label="Postal code"
                      value={newAddress.postal_code}
                      onChange={(e) => setNewAddress((a) => ({ ...a, postal_code: e.target.value }))}
                    />
                    <div className="sm:col-span-2">
                      <Button type="button" onClick={() => void createAddress()}>
                        Save address
                      </Button>
                    </div>
                  </div>
                ) : null}
              </section>

              <section className="border border-border p-4">
                <h2 className="mb-3 font-display text-lg font-semibold">Order notes</h2>
                <textarea
                  className="min-h-24 w-full rounded-md border border-border bg-surface px-3 py-2 text-sm"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Delivery instructions (optional)"
                />
              </section>
            </div>

            <aside className="space-y-4 border border-border p-4 lg:sticky lg:top-24 lg:self-start">
              <h2 className="font-display text-lg font-semibold">Order summary</h2>
              {summaryQuery.isLoading ? (
                <Spinner />
              ) : summary ? (
                <dl className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <dt className="text-text-muted">Items</dt>
                    <dd>{summary.itemCount}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-text-muted">Subtotal</dt>
                    <dd>{formatPrice(summary.subtotal)}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-text-muted">Discount</dt>
                    <dd>-{formatPrice(summary.discount)}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-text-muted">GST</dt>
                    <dd>{formatPrice(summary.gst)}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-text-muted">Shipping</dt>
                    <dd>{formatPrice(summary.shipping)}</dd>
                  </div>
                  <div className="flex justify-between border-t border-border pt-2 text-base font-semibold">
                    <dt>Total</dt>
                    <dd>{formatPrice(summary.grandTotal)}</dd>
                  </div>
                </dl>
              ) : (
                <p className="text-sm text-text-muted">Unable to load summary.</p>
              )}

              <Button type="button" fullWidth size="lg" isLoading={paying} onClick={() => void pay()}>
                Pay with Razorpay
              </Button>
            </aside>
          </div>
        )}
      </PageContainer>
    </div>
  )
}
