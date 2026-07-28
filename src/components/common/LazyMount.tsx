import { useEffect, useRef, useState, type ReactNode } from 'react'
import { cn } from '@/utils'

interface LazyMountProps {
  children: ReactNode
  /** CSS rootMargin for early prefetch (default 240px). */
  rootMargin?: string
  /** Placeholder height before mount to reduce layout shift. */
  minHeight?: number | string
  className?: string
  fallback?: ReactNode
}

/**
 * Mounts children only when near the viewport (IntersectionObserver).
 * Use for below-fold sections so JS/data work is deferred.
 */
export function LazyMount({
  children,
  rootMargin = '240px 0px',
  minHeight = 420,
  className,
  fallback = null,
}: LazyMountProps) {
  const ref = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const node = ref.current
    if (!node || visible) return

    if (typeof IntersectionObserver === 'undefined') {
      setVisible(true)
      return
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setVisible(true)
          observer.disconnect()
        }
      },
      { rootMargin, threshold: 0.01 },
    )

    observer.observe(node)
    return () => observer.disconnect()
  }, [rootMargin, visible])

  return (
    <div
      ref={ref}
      className={cn(className)}
      style={visible ? undefined : { minHeight }}
    >
      {visible ? children : fallback}
    </div>
  )
}
