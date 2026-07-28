import { Truck, Tag, Phone } from 'lucide-react'
import { ANNOUNCEMENT } from '@/constants'
import { Container } from '@/components/ui/Container'

export function AnnouncementBar() {
  const { shipping, offer, support } = ANNOUNCEMENT

  return (
    <div className="border-b border-secondary/10 bg-secondary text-white/90">
      <Container className="flex flex-col items-center justify-between gap-1.5 py-2 text-center text-[11px] tracking-wide sm:flex-row sm:gap-2 sm:text-left sm:text-xs">
        <p className="flex items-center gap-2">
          <Truck className="hidden h-3 w-3 shrink-0 opacity-70 sm:block" aria-hidden />
          <span>{shipping}</span>
        </p>
        <p className="flex items-center gap-2 font-medium text-white">
          <Tag className="hidden h-3 w-3 shrink-0 opacity-70 md:block" aria-hidden />
          <span>{offer}</span>
        </p>
        <p className="flex items-center gap-2">
          <Phone className="hidden h-3 w-3 shrink-0 opacity-70 lg:block" aria-hidden />
          <a href="tel:+15550102030" className="transition-colors hover:text-primary-light">
            {support}
          </a>
        </p>
      </Container>
    </div>
  )
}
