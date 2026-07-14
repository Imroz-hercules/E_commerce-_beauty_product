import { useRef, useState } from 'react'
import { ImagePlus, Loader2, X } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { imageService } from '@/services/media/imageService'
import { toast } from '@/store'
import { cn } from '@/utils'

interface ImageUploadFieldProps {
  label?: string
  value: string
  onChange: (url: string) => void
  folder?: string
  className?: string
}

export function ImageUploadField({
  label = 'Image',
  value,
  onChange,
  folder = 'banners',
  className,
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
          {uploading ? (
            <Loader2 className="h-6 w-6 animate-spin" />
          ) : (
            <ImagePlus className="h-6 w-6" />
          )}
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
          {uploading ? 'Uploading…' : 'Choose file'}
        </Button>
        {value ? (
          <Button type="button" variant="ghost" size="sm" onClick={() => onChange('')}>
            Clear
          </Button>
        ) : null}
      </div>

      <Input
        label="Or paste image URL"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="https://… or /uploads/…"
      />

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
