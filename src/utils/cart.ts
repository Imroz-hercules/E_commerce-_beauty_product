import type { CartLine, CartTotals, Coupon, ShippingOption, Product } from '@/types'
import { imageService } from '@/services/media/imageService'

const PLACEHOLDER_IMAGE =
  'https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=400&q=80'

export function cartLineToProduct(line: CartLine): Product {
  const price = line.price ?? 0
  const mrp = line.mrp ?? price
  const thumbnail = imageService.resolveUrl(line.thumbnail || PLACEHOLDER_IMAGE)
  return {
    id: line.productId ?? line.slug,
    slug: line.slug,
    name: line.name ?? line.slug,
    brand: '',
    brandSlug: '',
    category: '',
    categorySlug: '',
    description: '',
    shortDescription: '',
    ingredients: '',
    howToUse: '',
    benefits: [],
    price,
    mrp,
    discount: mrp > price ? Math.round(((mrp - price) / mrp) * 100) : 0,
    gstPercentage: line.gstPercentage ?? 0,
    stock: 99,
    sku: '',
    rating: 0,
    reviewCount: 0,
    images: [thumbnail],
    thumbnail,
    tags: [],
    featured: false,
    newArrival: false,
    bestSeller: false,
    createdAt: '',
    updatedAt: '',
  }
}

export function resolveCartProducts(
  lines: CartLine[],
  products: Product[] = [],
): Array<{ line: CartLine; product: Product }> {
  return lines.map((line) => {
    const fromCatalog = products.find((item) => item.slug === line.slug)
    if (fromCatalog) {
      return {
        line,
        product: {
          ...fromCatalog,
          price: line.price ?? fromCatalog.price,
          thumbnail: line.thumbnail || fromCatalog.thumbnail,
          name: line.name || fromCatalog.name,
        },
      }
    }
    return { line, product: cartLineToProduct(line) }
  })
}

export function calculateCartTotals(
  lines: CartLine[],
  products: Product[] = [],
  options: {
    shippingOption?: ShippingOption
    freeShippingThreshold?: number
    coupon: Coupon | null
  },
): CartTotals {
  const resolved = resolveCartProducts(lines, products)

  let totalMrp = 0
  let subtotal = 0
  let gst = 0
  let itemCount = 0

  for (const { line, product } of resolved) {
    itemCount += line.quantity
    totalMrp += product.mrp * line.quantity
    subtotal += product.price * line.quantity
    gst += ((product.price * product.gstPercentage) / 100) * line.quantity
  }

  const discount = Math.max(0, totalMrp - subtotal)

  let couponDiscount = 0
  if (options.coupon) {
    const eligible = subtotal >= (options.coupon.minOrder ?? 0)
    if (eligible) {
      couponDiscount =
        options.coupon.type === 'percentage'
          ? (subtotal * options.coupon.value) / 100
          : options.coupon.value
      couponDiscount = Math.min(couponDiscount, subtotal)
    }
  }

  const afterCoupon = Math.max(0, subtotal - couponDiscount)
  const threshold = options.freeShippingThreshold ?? 0
  const shippingCharge = options.shippingOption?.charge ?? 0
  const shipping =
    afterCoupon >= threshold || afterCoupon === 0 || !options.shippingOption ? 0 : shippingCharge

  const grandTotal = afterCoupon + gst + shipping

  return {
    itemCount,
    totalMrp,
    discount,
    subtotal,
    gst,
    shipping,
    couponDiscount,
    grandTotal,
  }
}
