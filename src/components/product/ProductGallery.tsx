import { useState } from 'react'
import { ChevronLeft, ChevronRight, Maximize2, ZoomIn } from 'lucide-react'
import { ImageZoom } from './ImageZoom'
import { cn } from '@/utils'
import { imageService } from '@/services/media/imageService'

interface ProductGalleryProps {
  images: string[]
  alt: string
  className?: string
}

export function ProductGallery({ images, alt, className }: ProductGalleryProps) {
  const resolved = images.map((image) => imageService.resolveUrl(image)).filter(Boolean)
  const [index, setIndex] = useState(0)
  const [zoomOpen, setZoomOpen] = useState(false)
  const current = resolved[index] ?? resolved[0]

  if (!current) return null

  const go = (next: number) => setIndex((next + resolved.length) % resolved.length)

  return (
    <div className={cn('space-y-3', className)}>
      <div className="relative aspect-square overflow-hidden bg-gray-100">
        <img
          key={current}
          src={current}
          alt={alt}
          className="h-full w-full object-cover"
          decoding="async"
        />

        <div className="absolute inset-x-0 top-3 flex justify-between px-3">
          <button
            type="button"
            aria-label="Zoom image"
            className="rounded-full bg-surface/90 p-2 text-text shadow-sm transition-colors hover:text-primary"
            onClick={() => setZoomOpen(true)}
          >
            <ZoomIn className="h-4 w-4" />
          </button>
          <button
            type="button"
            aria-label="Fullscreen placeholder"
            className="rounded-full bg-surface/90 p-2 text-text shadow-sm transition-colors hover:text-primary"
            onClick={() => setZoomOpen(true)}
          >
            <Maximize2 className="h-4 w-4" />
          </button>
        </div>

        {resolved.length > 1 ? (
          <>
            <button
              type="button"
              aria-label="Previous image"
              className="absolute top-1/2 left-3 -translate-y-1/2 rounded-full bg-surface/90 p-2 shadow-sm"
              onClick={() => go(index - 1)}
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              aria-label="Next image"
              className="absolute top-1/2 right-3 -translate-y-1/2 rounded-full bg-surface/90 p-2 shadow-sm"
              onClick={() => go(index + 1)}
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </>
        ) : null}
      </div>

      {resolved.length > 1 ? (
        <div className="flex gap-2 overflow-x-auto">
          {resolved.map((image, i) => (
            <button
              key={image}
              type="button"
              aria-label={`View image ${i + 1}`}
              aria-current={i === index}
              className={cn(
                'h-16 w-16 shrink-0 overflow-hidden border-2',
                i === index ? 'border-primary' : 'border-transparent',
              )}
              onClick={() => setIndex(i)}
            >
              <img src={image} alt="" className="h-full w-full object-cover" loading="lazy" decoding="async" />
            </button>
          ))}
        </div>
      ) : null}

      <ImageZoom isOpen={zoomOpen} onClose={() => setZoomOpen(false)} src={current} alt={alt} />
    </div>
  )
}
