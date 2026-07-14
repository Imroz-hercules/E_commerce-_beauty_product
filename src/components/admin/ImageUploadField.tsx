import { useRef, useState } from 'react'
import { ImagePlus, Loader2, X } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Textarea } from '@/components/ui/Textarea'
import { imageService } from '@/services/media/imageService'
import { toast } from '@/store'
import { cn } from '@/utils'

interface ImageUploadFieldProps {
  label?: string
  value: string
  onChange: (url: string) => void
  folder?: string
  className?: string
  /** Hide the URL paste input (upload-only). Default keeps URL as fallback. */
  allowUrl?: boolean
}

export function ImageUploadField({
  label = 'Image',
  value,
  onChange,
  folder = 'uploads',
  className,
  allowUrl = true,
}: ImageUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)
  const preview = imageService.resolveUrl(value)

  const handleFile = async (file: File | undefined) => {
    if (!file) return
    if (!file.type.startsWith('image/')) {
      toast({ title: 'Please choose an image file', variant: 'danger' })
      return
    }
    setUploading(true)
    try {
      const url = await imageService.upload(file, folder)
      onChange(url)
      toast({ title: 'Image uploaded', variant: 'success' })
    } catch (error) {
      toast({
        title: error instanceof Error ? error.message : 'Upload failed',
        variant: 'danger',
      })
    } finally {
      setUploading(false)
      if (inputRef.current) inputRef.current.value = ''
    }
  }

  return (
    <div className={cn('space-y-2', className)}>
      <p className="text-sm font-medium text-text">{label}</p>

      {preview ? (
        <div className="relative overflow-hidden rounded-md border border-border bg-gray-50">
          <img src={preview} alt="" className="h-40 w-full object-cover" />
          <button
            type="button"
            aria-label="Remove image"
            className="absolute top-2 right-2 rounded-full bg-surface/95 p-1.5 text-text shadow-sm hover:text-danger"
            onClick={() => onChange('')}
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ) : (
        <button
          type="button"
          disabled={uploading}
          onClick={() => inputRef.current?.click()}
          className="flex h-40 w-full flex-col items-center justify-center gap-2 rounded-md border border-dashed border-border bg-gray-50 text-sm text-text-muted transition-colors hover:border-primary hover:text-primary"
        >
          {uploading ? <Loader2 className="h-6 w-6 animate-spin" /> : <ImagePlus className="h-6 w-6" />}
          <span>{uploading ? 'Uploading…' : 'Click to upload from your computer'}</span>
          <span className="text-xs">JPEG, PNG, WebP, or GIF · max 5 MB</span>
        </button>
      )}

      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={uploading}
          onClick={() => inputRef.current?.click()}
        >
          {uploading ? 'Uploading…' : value ? 'Replace file' : 'Choose file'}
        </Button>
        {value ? (
          <Button type="button" variant="ghost" size="sm" onClick={() => onChange('')}>
            Clear
          </Button>
        ) : null}
      </div>

      {allowUrl ? (
        <Input
          label="Or paste image URL"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder="https://… or /uploads/…"
        />
      ) : null}

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        className="hidden"
        onChange={(event) => void handleFile(event.target.files?.[0])}
      />
    </div>
  )
}

interface ImageGalleryFieldProps {
  label?: string
  /** Newline-separated image URLs */
  value: string
  onChange: (value: string) => void
  folder?: string
  className?: string
}

function parseUrls(value: string): string[] {
  return value
    .split(/[\n,]+/)
    .map((item) => item.trim())
    .filter(Boolean)
}

/** Multi-image upload + optional URL list for product galleries. */
export function ImageGalleryField({
  label = 'Gallery images',
  value,
  onChange,
  folder = 'products',
  className,
}: ImageGalleryFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)
  const urls = parseUrls(value)

  const setUrls = (next: string[]) => onChange(next.join('\n'))

  const handleFiles = async (files: FileList | null) => {
    if (!files?.length) return
    setUploading(true)
    try {
      const uploaded: string[] = []
      for (const file of Array.from(files)) {
        if (!file.type.startsWith('image/')) {
          toast({ title: `${file.name} is not an image`, variant: 'danger' })
          continue
        }
        uploaded.push(await imageService.upload(file, folder))
      }
      if (uploaded.length) {
        setUrls([...urls, ...uploaded])
        toast({
          title:
            uploaded.length === 1
              ? 'Image uploaded'
              : `${uploaded.length} images uploaded`,
          variant: 'success',
        })
      }
    } catch (error) {
      toast({
        title: error instanceof Error ? error.message : 'Upload failed',
        variant: 'danger',
      })
    } finally {
      setUploading(false)
      if (inputRef.current) inputRef.current.value = ''
    }
  }

  return (
    <div className={cn('space-y-3', className)}>
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm font-medium text-text">{label}</p>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={uploading}
          onClick={() => inputRef.current?.click()}
        >
          {uploading ? 'Uploading…' : 'Upload images'}
        </Button>
      </div>

      {urls.length ? (
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {urls.map((url) => (
            <div key={url} className="relative overflow-hidden rounded-md border border-border bg-gray-50">
              <img src={imageService.resolveUrl(url)} alt="" className="aspect-square w-full object-cover" />
              <button
                type="button"
                aria-label="Remove image"
                className="absolute top-1.5 right-1.5 rounded-full bg-surface/95 p-1 text-text shadow-sm hover:text-danger"
                onClick={() => setUrls(urls.filter((item) => item !== url))}
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      ) : (
        <button
          type="button"
          disabled={uploading}
          onClick={() => inputRef.current?.click()}
          className="flex h-32 w-full flex-col items-center justify-center gap-2 rounded-md border border-dashed border-border bg-gray-50 text-sm text-text-muted transition-colors hover:border-primary hover:text-primary"
        >
          {uploading ? <Loader2 className="h-6 w-6 animate-spin" /> : <ImagePlus className="h-6 w-6" />}
          <span>{uploading ? 'Uploading…' : 'Click to upload gallery images'}</span>
        </button>
      )}

      <Textarea
        label="Or paste URLs (one per line)"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={'https://…\n/uploads/products/…'}
        rows={3}
      />

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        multiple
        className="hidden"
        onChange={(event) => void handleFiles(event.target.files)}
      />
    </div>
  )
}
