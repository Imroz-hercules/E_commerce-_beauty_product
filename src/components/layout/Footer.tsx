import { Link } from 'react-router-dom'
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
    <footer className="mt-auto border-t border-border bg-background">
      <Container className="py-14 sm:py-16 md:py-20">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-10">
          <div className="space-y-8 lg:col-span-4">
            <div>
              <Link
                to={ROUTES.HOME}
                className="font-display text-2xl font-medium tracking-[-0.02em] text-text"
              >
                {APP_NAME}
              </Link>
              <p className="mt-4 max-w-sm text-sm leading-relaxed text-text-muted">
                {STORE_CONTACT.aboutDescription}
              </p>
              <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2">
                {social.map((item) => (
                  <a
                    key={item.label}
                    href={item.href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={item.label}
                    className="text-[11px] font-medium tracking-[0.14em] text-text-muted uppercase transition-opacity hover:opacity-60"
                  >
                    {item.label}
                  </a>
                ))}
              </div>
            </div>
            <Newsletter variant="footer" />
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-2 md:grid-cols-4 lg:col-span-8">
            {FOOTER_SECTIONS.map((section) => (
              <div key={section.title}>
                <h3 className="text-[11px] font-medium tracking-[0.16em] text-text-muted uppercase">
                  {section.title}
                </h3>
                <ul className="mt-4 space-y-2.5">
                  {section.links.map((link) => (
                    <li key={`${section.title}-${link.label}`}>
                      <Link
                        to={link.href}
                        className="text-sm text-text/80 transition-opacity hover:opacity-60"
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

      <div className="border-t border-border/80">
        <Container className="flex flex-col items-center justify-between gap-3 py-5 text-center text-[11px] tracking-wide text-text-muted sm:flex-row sm:text-left">
          <p>
            © {new Date().getFullYear()} {copyright}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-5">
            {FOOTER_BOTTOM_LINKS.map((link) => (
              <Link key={link.href} to={link.href} className="transition-opacity hover:opacity-60">
                {link.label}
              </Link>
            ))}
          </div>
        </Container>
      </div>
    </footer>
  )
}
