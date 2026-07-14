import { Link } from 'react-router-dom'
import { ExternalLink } from 'lucide-react'
import {
  APP_NAME,
  FOOTER_BOTTOM_LINKS,
  FOOTER_SECTIONS,
  SOCIAL_LINKS,
  ROUTES,
  STORE_CONTACT,
} from '@/constants'
import { Container } from '@/components/ui/Container'
import { Newsletter } from '@/components/home/Newsletter'

export function Footer() {
  const copyright = STORE_CONTACT.copyright
  const social = SOCIAL_LINKS

  return (
    <footer className="mt-auto border-t border-border bg-surface">
      <Container className="py-12">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="space-y-8 lg:col-span-4">
            <div>
              <Link to={ROUTES.HOME} className="font-display text-lg font-semibold text-primary">
                {APP_NAME}
              </Link>
              <p className="mt-3 max-w-sm text-sm text-text-muted">
                {STORE_CONTACT.aboutDescription}
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-2">
                {social.map((item) => (
                  <a
                    key={item.label}
                    href={item.href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={item.label}
                    className="inline-flex items-center gap-1.5 rounded-md px-2 py-1.5 text-xs font-medium text-text-muted transition-colors hover:bg-gray-100 hover:text-primary"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    {item.label}
                  </a>
                ))}
              </div>
            </div>
            <Newsletter variant="footer" />
          </div>

          <div className="grid grid-cols-2 gap-8 min-[480px]:grid-cols-2 md:grid-cols-4 lg:col-span-8">
            {FOOTER_SECTIONS.map((section) => (
              <div key={section.title}>
                <h3 className="font-display text-sm font-semibold text-text">{section.title}</h3>
                <ul className="mt-3 space-y-2">
                  {section.links.map((link) => (
                    <li key={`${section.title}-${link.label}`}>
                      <Link
                        to={link.href}
                        className="text-sm text-text-muted transition-colors hover:text-primary"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </Container>

      <div className="border-t border-border">
        <Container className="flex flex-col items-center justify-between gap-3 py-4 text-sm text-text-muted sm:flex-row">
          <p>
            © {new Date().getFullYear()} {copyright}
          </p>
          <div className="flex items-center gap-4">
            {FOOTER_BOTTOM_LINKS.map((link) => (
              <Link key={link.href} to={link.href} className="transition-colors hover:text-primary">
                {link.label}
              </Link>
            ))}
          </div>
        </Container>
      </div>
    </footer>
  )
}
