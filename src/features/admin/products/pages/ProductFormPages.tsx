import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { AdminPage } from '@/features/admin/shared'
import { ROUTES } from '@/constants'
import { toast } from '@/store'
import { ProductForm, type ProductFormValues } from '../components/ProductForm'
import { productService } from '../services/productService'
import type { AdminProduct } from '@/features/admin/shared/types'

function valuesToPayload(values: ProductFormValues) {
  return {
    name: values.name,
    brand: '',
    brandId: values.brandId,
    category: '',
    categoryId: values.categoryId,
    description: values.description,
    shortDescription: values.shortDescription,
    price: values.price,
    mrp: values.mrp,
    discount: values.discount,
    gstPercentage: values.gstPercentage,
    stock: values.stock,
    lowStockThreshold: values.lowStockThreshold,
    sku: values.sku,
    thumbnail: values.thumbnail,
    images: values.images
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean),
    tags: values.tags
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean),
    status: values.status,
    featured: values.featured,
    bestSeller: values.bestSeller,
    newArrival: values.newArrival,
    seoTitle: values.seoTitle || values.name,
    seoDescription: values.seoDescription || values.shortDescription,
    weightGrams: values.weightGrams,
  }
}

export function ProductCreatePage() {
  const navigate = useNavigate()
  const [submitting, setSubmitting] = useState(false)

  const onSubmit = async (values: ProductFormValues) => {
    setSubmitting(true)
    try {
      await productService.create(valuesToPayload(values))
      toast({ title: 'Product created', variant: 'success' })
      navigate(ROUTES.ADMIN_PRODUCTS)
    } catch (error) {
      toast({
        title: error instanceof Error ? error.message : 'Create failed',
        variant: 'danger',
      })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AdminPage
      title="Add product"
      description="Shopify-style product editor with pricing, inventory, SEO, and preview."
      breadcrumbs={[
        { label: 'Admin', href: ROUTES.ADMIN_DASHBOARD },
        { label: 'Products', href: ROUTES.ADMIN_PRODUCTS },
        { label: 'New' },
      ]}
    >
      <ProductForm
        onSubmit={onSubmit}
        onCancel={() => navigate(ROUTES.ADMIN_PRODUCTS)}
        submitting={submitting}
      />
    </AdminPage>
  )
}

export function ProductEditPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [product, setProduct] = useState<AdminProduct | null>(null)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (!id) return
    void productService.getById(id).then(setProduct)
  }, [id])

  const onSubmit = async (values: ProductFormValues) => {
    if (!id) return
    setSubmitting(true)
    try {
      await productService.update(id, valuesToPayload(values))
      toast({ title: 'Product updated', variant: 'success' })
      navigate(ROUTES.ADMIN_PRODUCTS)
    } catch (error) {
      toast({
        title: error instanceof Error ? error.message : 'Update failed',
        variant: 'danger',
      })
    } finally {
      setSubmitting(false)
    }
  }

  if (!product) {
    return <AdminPage title="Edit product">Loading…</AdminPage>
  }

  return (
    <AdminPage
      title="Edit product"
      description={product.name}
      breadcrumbs={[
        { label: 'Admin', href: ROUTES.ADMIN_DASHBOARD },
        { label: 'Products', href: ROUTES.ADMIN_PRODUCTS },
        { label: product.name },
      ]}
    >
      <ProductForm
        initial={product}
        onSubmit={onSubmit}
        onCancel={() => navigate(ROUTES.ADMIN_PRODUCTS)}
        submitting={submitting}
      />
    </AdminPage>
  )
}
