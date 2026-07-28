import { forwardRef, useCallback, useEffect, useState, type ImgHTMLAttributes, type SyntheticEvent } from 'react'
import { cn } from '@/utils'

interface LazyImageProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'loading' | 'src'> {
  /** Force eager load (hero / LCP image). Default is lazy. */
  eager?: boolean
  src?: string | null
}

/**
 * Image with native lazy-loading + async decode by default.
 * Fades in once loaded (also handles already-cached images).
 * Never renders an empty `src` (avoids full-page re-fetch warnings).
 */
export const LazyImage = forwardRef<HTMLImageElement, LazyImageProps>(
  ({ className, eager = false, onLoad, alt = '', src, ...props }, ref) => {
    const resolvedSrc = typeof src === 'string' ? src.trim() : ''
    const [loaded, setLoaded] = useState(Boolean(eager) && Boolean(resolvedSrc))
    const [failed, setFailed] = useState(false)

    useEffect(() => {
      setFailed(false)
      setLoaded(Boolean(eager) && Boolean(resolvedSrc))
    }, [resolvedSrc, eager])

    const handleRef = useCallback(
      (node: HTMLImageElement | null) => {
        if (typeof ref === 'function') ref(node)
        else if (ref) ref.current = node
        if (node?.complete && node.naturalWidth > 0) {
          setLoaded(true)
        }
      },
      [ref],
    )

    const handleLoad = (event: SyntheticEvent<HTMLImageElement>) => {
      setLoaded(true)
      setFailed(false)
      onLoad?.(event)
    }

    if (!resolvedSrc || failed) {
      return (
        <div
          className={cn('bg-gray-100', className)}
          role="img"
          aria-label={alt || undefined}
          aria-hidden={!alt}
        />
      )
    }

    return (
      <img
        ref={handleRef}
        alt={alt}
        src={resolvedSrc}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        className={cn(
          'transition-opacity duration-300',
          loaded ? 'opacity-100' : 'opacity-0',
          className,
        )}
        onLoad={handleLoad}
        onError={() => setFailed(true)}
        {...props}
      />
    )
  },
)

LazyImage.displayName = 'LazyImage'
