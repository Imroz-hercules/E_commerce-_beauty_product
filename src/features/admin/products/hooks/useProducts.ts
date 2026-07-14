import { useCallback, useEffect, useState } from 'react'
import type { AdminProduct } from '@/features/admin/shared/types'
import { productService } from '../services/productService'

export function useProducts() {
  const [items, setItems] = useState<AdminProduct[]>([])
  const [loading, setLoading] = useState(true)

  const refresh = useCallback(async () => {
    setLoading(true)
    const data = await productService.list()
    setItems(data)
    setLoading(false)
  }, [])

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void refresh()
    }, 0)
    return () => window.clearTimeout(timer)
  }, [refresh])

  return { items, loading, refresh, setItems }
}
