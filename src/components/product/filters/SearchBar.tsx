import { useState, type FormEvent } from 'react'
import { Search } from 'lucide-react'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { cn } from '@/utils'

const RECENT = ['skincare', 'serum', 'lipstick']
const POPULAR = ['moisturizer', 'sunscreen', 'perfume', 'mascara']

interface SearchBarProps {
  value?: string
  onSearch: (query: string) => void
  className?: string
  showSuggestions?: boolean
}

export function SearchBar({
  value = '',
  onSearch,
  className,
  showSuggestions = true,
}: SearchBarProps) {
  const [query, setQuery] = useState(value)
  const [focused, setFocused] = useState(false)

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    onSearch(query.trim())
    setFocused(false)
  }

  return (
    <div className={cn('relative', className)}>
      <form onSubmit={handleSubmit} className="flex gap-2">
        <Input
          type="search"
          name="q"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => window.setTimeout(() => setFocused(false), 150)}
          placeholder="Search products, brands…"
          aria-label="Search products"
          className="flex-1"
        />
        <Button type="submit" leftIcon={<Search className="h-4 w-4" />}>
          Search
        </Button>
      </form>

      {showSuggestions && focused ? (
        <div className="absolute top-full z-20 mt-2 w-full border border-border bg-surface p-4 shadow-lg">
          <p className="text-xs font-semibold tracking-wide text-text-muted uppercase">
            Recent searches
          </p>
          <ul className="mt-2 space-y-1">
            {RECENT.map((item) => (
              <li key={item}>
                <button
                  type="button"
                  className="text-sm text-text hover:text-primary"
                  onMouseDown={() => {
                    setQuery(item)
                    onSearch(item)
                  }}
                >
                  {item}
                </button>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-xs font-semibold tracking-wide text-text-muted uppercase">
            Popular searches
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {POPULAR.map((item) => (
              <button
                key={item}
                type="button"
                className="rounded-md border border-border px-2 py-1 text-xs text-text-muted hover:border-primary hover:text-primary"
                onMouseDown={() => {
                  setQuery(item)
                  onSearch(item)
                }}
              >
                {item}
              </button>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  )
}
