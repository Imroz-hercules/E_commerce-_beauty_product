import { Truck, Tag, Phone } from 'lucide-react'
import { ANNOUNCEMENT } from '@/constants'
import { Container } from '@/components/ui/Container'

export function AnnouncementBar() {
  const { shipping, offer, support } = ANNOUNCEMENT

  return (
    <div className="border-b border-primary-dark/20 bg-secondary text-white">
      <Container className="flex flex-col items-center justify-between gap-2 py-2 text-center text-xs sm:flex-row sm:text-left sm:text-sm">
        <p className="flex items-center gap-2">
          <Truck className="hidden h-3.5 w-3.5 shrink-0 sm:block" aria-hidden />
          <span>{shipping}</span>
        </p>
        <p className="flex items-center gap-2 font-medium">
          <Tag className="hidden h-3.5 w-3.5 shrink-0 md:block" aria-hidden />
          <span>{offer}</span>
        </p>
        <p className="flex items-center gap-2">
          <Phone className="hidden h-3.5 w-3.5 shrink-0 lg:block" aria-hidden />
          <a href="tel:+15550102030" className="transition-colors hover:text-primary-light">
            {support}
          </a>
        </p>
      </Container>
    </div>
  )
}
