import { ROUTES } from './routes'

export interface FooterLink {
  label: string
  href: string
}

export interface FooterSection {
  title: string
  links: FooterLink[]
}

export interface SocialLink {
  label: string
  href: string
  icon: 'instagram' | 'facebook' | 'twitter' | 'youtube'
}

export const FOOTER_SECTIONS: FooterSection[] = [
  {
    title: 'About',
    links: [
      { label: 'Our Story', href: ROUTES.ABOUT },
      { label: 'Contact Us', href: ROUTES.CONTACT },
    ],
  },
  {
    title: 'Categories',
    links: [
      { label: 'All Categories', href: ROUTES.CATEGORIES },
      { label: 'All Products', href: ROUTES.PRODUCTS },
    ],
  },
  {
    title: 'Explore',
    links: [
      { label: 'All Products', href: ROUTES.PRODUCTS },
      { label: 'Search', href: ROUTES.SEARCH },
      { label: 'Contact Us', href: ROUTES.CONTACT },
    ],
  },
  {
    title: 'Policies',
    links: [
      { label: 'Privacy Policy', href: ROUTES.PRIVACY_POLICY },
      { label: 'Terms & Conditions', href: ROUTES.TERMS_AND_CONDITIONS },
    ],
  },
  {
    title: 'Contact',
    links: [
      { label: 'Get in Touch', href: ROUTES.CONTACT },
      { label: 'Support', href: ROUTES.CONTACT },
    ],
  },
]

export const SOCIAL_LINKS: SocialLink[] = [
  { label: 'Instagram', href: 'https://instagram.com', icon: 'instagram' },
  { label: 'Facebook', href: 'https://facebook.com', icon: 'facebook' },
  { label: 'Twitter', href: 'https://twitter.com', icon: 'twitter' },
  { label: 'YouTube', href: 'https://youtube.com', icon: 'youtube' },
]

export const FOOTER_BOTTOM_LINKS: FooterLink[] = [
  { label: 'Privacy', href: ROUTES.PRIVACY_POLICY },
  { label: 'Terms', href: ROUTES.TERMS_AND_CONDITIONS },
]
