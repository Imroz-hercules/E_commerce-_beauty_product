import { useEffect, useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import type { AdminProduct } from '@/features/admin/shared/types'
import { AdminCard } from '@/features/admin/shared'
import { Input } from '@/components/ui/Input'
import { Textarea } from '@/components/ui/Textarea'
import { Button } from '@/components/ui/Button'
import { ImageGalleryField, ImageUploadField } from '@/components/admin/ImageUploadField'
import { formatPrice, cn } from '@/utils'
import { brandService } from '@/features/admin/brands/services/brandService'
import { categoryService } from '@/features/admin/categories/services/categoryService'
import { imageService } from '@/services/media/imageService'
import type { AdminBrand, AdminCategory } from '@/features/admin/shared/types'

const productFormSchema = z.object({
  name: z.string().min(2, 'Name is required'),
  brandId: z.string().min(1, 'Brand is required'),
  categoryId: z.string().min(1, 'Category is required'),
  description: z.string().min(10, 'Description is required'),
  shortDescription: z.string().min(5, 'Short description is required'),
  price: z.number().positive(),
  mrp: z.number().positive(),
  discount: z.number().min(0).max(100),
  gstPercentage: z.number().min(0).max(100),
  stock: z.number().min(0),
  lowStockThreshold: z.number().min(0),
  sku: z.string().min(2),
  thumbnail: z
    .string()
    .min(1, 'Thumbnail is required')
    .refine((value) => imageService.validateUrl(value), 'Upload an image or enter a valid URL'),
  images: z.string().min(1, 'Add at least one gallery image'),
  tags: z.string(),
  status: z.enum(['active', 'draft', 'archived']),
  featured: z.boolean(),
  bestSeller: z.boolean(),
  newArrival: z.boolean(),
  seoTitle: z.string(),
  seoDescription: z.string(),
  weightGrams: z.number().min(0),
})

export type ProductFormValues = z.infer<typeof productFormSchema>

const SECTIONS = [
  { id: 'general', label: 'General' },
  { id: 'pricing', label: 'Pricing' },
  { id: 'inventory', label: 'Inventory' },
  { id: 'seo', label: 'SEO' },
  { id: 'images', label: 'Images' },
  { id: 'status', label: 'Status' },
  { id: 'preview', label: 'Preview' },
] as const

interface ProductFormProps {
  initial?: AdminProduct | null
  onSubmit: (values: ProductFormValues) => Promise<void>
  onCancel: () => void
  submitting?: boolean
}

function toValues(
  product?: AdminProduct | null,
  brands: AdminBrand[] = [],
  categories: AdminCategory[] = [],
): ProductFormValues {
  if (!product) {
    return {
      name: '',
      brandId: brands[0]?.id ?? '',
      categoryId: categories[0]?.id ?? '',
      description: '',
      shortDescription: '',
      price: 0,
      mrp: 0,
      discount: 0,
      gstPercentage: 18,
      stock: 0,
      lowStockThreshold: 10,
      sku: '',
      thumbnail: '',
      images: '',
      tags: '',
      status: 'draft',
      featured: false,
      bestSeller: false,
      newArrival: true,
      seoTitle: '',
      seoDescription: '',
      weightGrams: 100,
    }
  }
  return {
    name: product.name,
    brandId: product.brandId,
    categoryId: product.categoryId,
    description: product.description,
    shortDescription: product.shortDescription,
    price: product.price,
    mrp: product.mrp,
    discount: product.discount,
    gstPercentage: product.gstPercentage,
    stock: product.stock,
    lowStockThreshold: product.lowStockThreshold,
    sku: product.sku,
    thumbnail: product.thumbnail,
    images: product.images.join('\n'),
    tags: product.tags.join(', '),
    status: product.status,
    featured: product.featured,
    bestSeller: product.bestSeller,
    newArrival: product.newArrival,
    seoTitle: product.seoTitle,
    seoDescription: product.seoDescription,
    weightGrams: product.weightGrams,
  }
}

export function ProductForm({ initial, onSubmit, onCancel, submitting }: ProductFormProps) {
  const [section, setSection] = useState<(typeof SECTIONS)[number]['id']>('general')
  const [brands, setBrands] = useState<AdminBrand[]>([])
  const [categories, setCategories] = useState<AdminCategory[]>([])
  const {
    register,
    handleSubmit,
    control,
    reset,
    setValue,
    formState: { errors },
  } = useForm<ProductFormValues>({
    resolver: zodResolver(productFormSchema),
    defaultValues: toValues(initial),
  })

  useEffect(() => {
    void Promise.all([brandService.list(), categoryService.list()]).then(([b, c]) => {
      setBrands(b)
      setCategories(c)
      reset(toValues(initial, b, c))
    })
  }, [initial, reset])

  useEffect(() => {
    reset(toValues(initial, brands, categories))
  }, [initial, brands, categories, reset])

  const values = useWatch({ control })

  return (
    <form
      className="grid gap-6 lg:grid-cols-[200px_1fr]"
      onSubmit={handleSubmit(async (data) => onSubmit(data))}
      noValidate
    >
      <nav className="flex gap-2 overflow-x-auto lg:flex-col" aria-label="Product form sections">
        {SECTIONS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setSection(item.id)}
            className={cn(
              'rounded-md px-3 py-2 text-left text-sm font-medium whitespace-nowrap transition-colors',
              section === item.id
                ? 'bg-primary-light text-primary-dark'
                : 'text-text-muted hover:bg-gray-100 hover:text-text',
            )}
          >
            {item.label}
          </button>
        ))}
      </nav>

      <div className="space-y-4">
        {section === 'general' ? (
          <AdminCard title="General information">
            <div className="grid gap-4 md:grid-cols-2">
              <Input label="Name" error={errors.name?.message} {...register('name')} />
              <Input label="SKU" error={errors.sku?.message} {...register('sku')} />
              <div>
                <label className="mb-1.5 block text-sm font-medium text-text">Brand</label>
                <select className="h-10 w-full rounded-md border border-border bg-surface px-3 text-sm" {...register('brandId')}>
                  {brands.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-text">Category</label>
                <select className="h-10 w-full rounded-md border border-border bg-surface px-3 text-sm" {...register('categoryId')}>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="md:col-span-2">
                <Textarea label="Short description" error={errors.shortDescription?.message} {...register('shortDescription')} />
              </div>
              <div className="md:col-span-2">
                <Textarea label="Description" rows={5} error={errors.description?.message} {...register('description')} />
              </div>
              <Input label="Tags (comma separated)" {...register('tags')} />
              <Input label="Weight (grams)" type="number" {...register('weightGrams', { valueAsNumber: true })} />
            </div>
          </AdminCard>
        ) : null}

        {section === 'pricing' ? (
          <AdminCard title="Pricing & GST">
            <div className="grid gap-4 md:grid-cols-2">
              <Input label="Price" type="number" step="0.01" error={errors.price?.message} {...register('price', { valueAsNumber: true })} />
              <Input label="MRP" type="number" step="0.01" error={errors.mrp?.message} {...register('mrp', { valueAsNumber: true })} />
              <Input label="Discount %" type="number" {...register('discount', { valueAsNumber: true })} />
              <Input label="GST %" type="number" {...register('gstPercentage', { valueAsNumber: true })} />
            </div>
          </AdminCard>
        ) : null}

        {section === 'inventory' ? (
          <AdminCard title="Inventory">
            <div className="grid gap-4 md:grid-cols-2">
              <Input label="Stock" type="number" error={errors.stock?.message} {...register('stock', { valueAsNumber: true })} />
              <Input label="Low stock threshold" type="number" {...register('lowStockThreshold', { valueAsNumber: true })} />
            </div>
          </AdminCard>
        ) : null}

        {section === 'seo' ? (
          <AdminCard title="SEO">
            <div className="space-y-4">
              <Input label="SEO title" {...register('seoTitle')} />
              <Textarea label="SEO description" rows={4} {...register('seoDescription')} />
            </div>
          </AdminCard>
        ) : null}

        {section === 'images' ? (
          <AdminCard title="Images & gallery">
            <div className="space-y-6">
              <ImageUploadField
                label="Thumbnail"
                value={values.thumbnail ?? ''}
                onChange={(url) => {
                  setValue('thumbnail', url, { shouldValidate: true, shouldDirty: true })
                  if (url && !(values.images ?? '').trim()) {
                    setValue('images', url, { shouldValidate: true, shouldDirty: true })
                  }
                }}
                folder="products"
              />
              {errors.thumbnail?.message ? (
                <p className="text-xs text-danger">{errors.thumbnail.message}</p>
              ) : null}
              <ImageGalleryField
                label="Gallery images"
                value={values.images ?? ''}
                onChange={(next) => setValue('images', next, { shouldValidate: true, shouldDirty: true })}
                folder="products"
              />
              {errors.images?.message ? (
                <p className="text-xs text-danger">{errors.images.message}</p>
              ) : null}
            </div>
          </AdminCard>
        ) : null}

        {section === 'status' ? (
          <AdminCard title="Status & flags">
            <div className="space-y-4">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-text">Status</label>
                <select className="h-10 w-full rounded-md border border-border bg-surface px-3 text-sm" {...register('status')}>
                  <option value="active">Active</option>
                  <option value="draft">Draft</option>
                  <option value="archived">Archived</option>
                </select>
              </div>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" {...register('featured')} /> Featured product
              </label>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" {...register('bestSeller')} /> Best seller
              </label>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" {...register('newArrival')} /> New arrival
              </label>
            </div>
          </AdminCard>
        ) : null}

        {section === 'preview' ? (
          <AdminCard title="Preview">
            <div className="grid gap-4 md:grid-cols-[160px_1fr]">
              <img
                src={imageService.resolveUrl(values.thumbnail)}
                alt=""
                className="aspect-square rounded-md object-cover"
              />
              <div className="space-y-2">
                <p className="font-display text-xl font-semibold text-text">{values.name || 'Untitled product'}</p>
                <p className="text-sm text-text-muted">{values.shortDescription || 'No short description yet.'}</p>
                <p className="text-lg font-medium text-primary">{formatPrice(Number(values.price || 0))}</p>
                <p className="text-xs text-text-muted">
                  SKU {values.sku || '—'} · Stock {values.stock} · {values.status}
                </p>
              </div>
            </div>
          </AdminCard>
        ) : null}

        <div className="flex flex-wrap justify-end gap-2">
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
          <Button type="submit" isLoading={submitting}>
            {initial ? 'Save product' : 'Create product'}
          </Button>
        </div>
      </div>
    </form>
  )
}
