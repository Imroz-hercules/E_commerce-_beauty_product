import { X } from 'lucide-react'
import { AnimatePresence, motion } from 'framer-motion'

interface ImageZoomProps {
  isOpen: boolean
  onClose: () => void
  src: string
  alt: string
}

export function ImageZoom({ isOpen, onClose, src, alt }: ImageZoomProps) {
  return (
    <AnimatePresence>
      {isOpen ? (
        <motion.div
          className="fixed inset-0 z-[var(--z-modal)] flex items-center justify-center bg-secondary/80 p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          role="dialog"
          aria-modal="true"
          aria-label="Zoomed product image"
        >
          <button
            type="button"
            className="absolute inset-0 cursor-zoom-out"
            aria-label="Close zoom"
            onClick={onClose}
          />
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            className="relative max-h-[90vh] max-w-4xl"
          >
            <button
              type="button"
              aria-label="Close"
              className="absolute -top-10 right-0 rounded-full bg-surface p-2 text-text"
              onClick={onClose}
            >
              <X className="h-4 w-4" />
            </button>
            <img src={src} alt={alt} className="max-h-[85vh] w-full object-contain" />
            <p className="mt-2 text-center text-xs text-white/80">Zoom preview placeholder</p>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  )
}
