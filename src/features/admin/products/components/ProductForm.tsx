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
import { brandService } from '@/features/admin/brands/services/brandService'
import { categoryService } from '@/features/admin/categories/services/categoryService'
import { imageService } from '@/services/media/imageService'
import type { AdminBrand, AdminCategory } from '@/features/admin/shared/types'

const productFormSchema = z
  .object({
    name: z.string().min(2, 'Enter a product name'),
    brandId: z.string().min(1, 'Select a brand'),
    categoryId: z.string().min(1, 'Select a category'),
    description: z.string().min(5, 'Add a short description'),
    shortDescription: z.string().optional().default(''),
    price: z.number().positive('Enter selling price'),
    mrp: z.number().min(0, 'Enter MRP'),
    discount: z.number().min(0).max(100),
    gstPercentage: z.number().min(0).max(100),
    stock: z.number().min(0, 'Stock cannot be negative'),
    lowStockThreshold: z.number().min(0),
    sku: z.string().min(2, 'Enter a SKU'),
    thumbnail: z
      .string()
      .min(1, 'Add a product photo')
      .refine((value) => imageService.validateUrl(value), 'Upload an image or enter a valid URL'),
    images: z.string().min(1, 'Add at least one photo'),
    tags: z.string(),
    status: z.enum(['active', 'draft', 'archived']),
    featured: z.boolean(),
    bestSeller: z.boolean(),
    newArrival: z.boolean(),
    seoTitle: z.string(),
    seoDescription: z.string(),
    weightGrams: z.number().min(0),
  })
  .superRefine((data, ctx) => {
    const mrp = data.mrp > 0 ? data.mrp : data.price
    if (data.price > mrp) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Sell price cannot be higher than MRP',
        path: ['price'],
      })
    }
  })

export type ProductFormValues = z.infer<typeof productFormSchema>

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
      newArrival: false,
      seoTitle: '',
      seoDescription: '',
      weightGrams: 0,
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

  const prepareAndSubmit = handleSubmit(async (data) => {
    // If MRP left blank/0, use sell price. Never send price > MRP to API.
    const price = Number(data.price) || 0
    const mrp = Number(data.mrp) > 0 ? Number(data.mrp) : price
    if (price > mrp) {
      return
    }
    const short =
      data.shortDescription?.trim() ||
      data.description.trim().slice(0, 120)
    await onSubmit({
      ...data,
      price,
      mrp,
      shortDescription: short,
      seoTitle: data.seoTitle || data.name,
      seoDescription: data.seoDescription || short,
      discount:
        mrp > 0 && price < mrp
          ? Math.round(((mrp - price) / mrp) * 1000) / 10
          : 0,
    })
  })

  return (
    <form className="mx-auto max-w-3xl space-y-5" onSubmit={prepareAndSubmit} noValidate>
      <AdminCard title="1. Basics">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Input
              label="Product name"
              placeholder="e.g. Hydrating Face Serum"
              error={errors.name?.message}
              {...register('name')}
            />
          </div>
          <Input
            label="SKU"
            placeholder="e.g. SERUM-001"
            error={errors.sku?.message}
            {...register('sku')}
          />
          <div>
            <label className="mb-1.5 block text-sm font-medium text-text">Brand</label>
            <select
              className="h-10 w-full rounded-md border border-border bg-surface px-3 text-sm"
              {...register('brandId')}
            >
              {brands.length === 0 ? <option value="">No brands yet</option> : null}
              {brands.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
            {errors.brandId?.message ? (
              <p className="mt-1 text-xs text-danger">{errors.brandId.message}</p>
            ) : null}
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-sm font-medium text-text">Category</label>
            <select
              className="h-10 w-full rounded-md border border-border bg-surface px-3 text-sm"
              {...register('categoryId')}
            >
              {categories.length === 0 ? <option value="">No categories yet</option> : null}
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            {errors.categoryId?.message ? (
              <p className="mt-1 text-xs text-danger">{errors.categoryId.message}</p>
            ) : null}
          </div>
        </div>
      </AdminCard>

      <AdminCard title="2. Photo" description="Upload one main photo. Extra gallery photos are optional.">
        <div className="space-y-5">
          <ImageUploadField
            label="Main photo"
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
            label="More photos (optional)"
            value={values.images ?? ''}
            onChange={(next) => setValue('images', next, { shouldValidate: true, shouldDirty: true })}
            folder="products"
          />
          {errors.images?.message ? (
            <p className="text-xs text-danger">{errors.images.message}</p>
          ) : null}
        </div>
      </AdminCard>

      <AdminCard title="3. Price & stock">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Input
            label="MRP (₹)"
            type="number"
            step="0.01"
            min="0"
            error={errors.mrp?.message}
            {...register('mrp', { valueAsNumber: true })}
          />
          <Input
            label="Sell price (₹)"
            type="number"
            step="0.01"
            min="0"
            error={errors.price?.message}
            {...register('price', { valueAsNumber: true })}
          />
          <Input
            label="GST %"
            type="number"
            min="0"
            error={errors.gstPercentage?.message}
            {...register('gstPercentage', { valueAsNumber: true })}
          />
          <Input
            label="Stock qty"
            type="number"
            min="0"
            error={errors.stock?.message}
            {...register('stock', { valueAsNumber: true })}
          />
        </div>
        <p className="mt-3 text-xs text-text-muted">
          Sell price must be less than or equal to MRP. If MRP is empty, it uses the sell price.
          GST defaults to 18%.
        </p>
      </AdminCard>

      <AdminCard title="4. Details">
        <div className="space-y-4">
          <Textarea
            label="Description"
            rows={4}
            placeholder="What is this product? Who is it for?"
            error={errors.description?.message}
            {...register('description')}
          />
        </div>
      </AdminCard>

      <AdminCard title="5. Publish">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="w-full max-w-xs">
            <label className="mb-1.5 block text-sm font-medium text-text">Status</label>
            <select
              className="h-10 w-full rounded-md border border-border bg-surface px-3 text-sm"
              {...register('status')}
            >
              <option value="draft">Draft (not visible in shop)</option>
              <option value="active">Active (live in shop)</option>
              <option value="archived">Archived</option>
            </select>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="outline" onClick={onCancel}>
              Cancel
            </Button>
            <Button type="submit" isLoading={submitting}>
              {initial ? 'Save product' : 'Create product'}
            </Button>
          </div>
        </div>
      </AdminCard>

      {/* Hidden fields kept for API compatibility */}
      <input type="hidden" {...register('shortDescription')} />
      <input type="hidden" {...register('discount', { valueAsNumber: true })} />
      <input type="hidden" {...register('lowStockThreshold', { valueAsNumber: true })} />
      <input type="hidden" {...register('tags')} />
      <input type="hidden" {...register('weightGrams', { valueAsNumber: true })} />
      <input type="hidden" {...register('seoTitle')} />
      <input type="hidden" {...register('seoDescription')} />
      <input type="hidden" {...register('featured')} />
      <input type="hidden" {...register('bestSeller')} />
      <input type="hidden" {...register('newArrival')} />
    </form>
  )
}
