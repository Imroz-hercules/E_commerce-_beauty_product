import type {
  Collection,
  HeroSlide,
  InstagramItem,
  OfferBannerData,
  Testimonial,
  AnnouncementData,
} from '@/types'

export const ANNOUNCEMENT: AnnouncementData = {
  shipping: 'Free shipping on orders over $50',
  offer: 'Summer Glow · Flat 30% OFF selected sets',
  support: 'Support +1 (555) 010-2030',
}

export const HOME_HEROES: HeroSlide[] = [
  {
    id: 'hero-1',
    heading: 'Beauty that feels like ceremony',
    description: 'Curated skincare, color, and scent for rituals worth slowing down for.',
    ctaLabel: 'Shop the edit',
    ctaHref: '/products',
    image:
      'https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=1400&q=75',
  },
  {
    id: 'hero-2',
    heading: 'Soft color. Strong presence.',
    description: 'Discover pigments and finishes designed for luminous everyday wear.',
    ctaLabel: 'Explore makeup',
    ctaHref: '/categories',
    image:
      'https://images.unsplash.com/photo-1512496015851-a90fb38ba796?auto=format&fit=crop&w=1400&q=75',
  },
  {
    id: 'hero-3',
    heading: 'Scent that lingers',
    description: 'Fragrances composed for warmth, clarity, and quiet confidence.',
    ctaLabel: 'Browse perfume',
    ctaHref: '/products',
    image:
      'https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=1400&q=75',
  },
]

export const HOME_OFFER: OfferBannerData = {
  id: 'offer-summer',
  eyebrow: 'Limited season',
  title: 'Summer Sale',
  subtitle: 'Flat 30% OFF',
  description: 'Selected skincare sets and glow essentials — while stocks last.',
  ctaLabel: 'Shop offers',
  ctaHref: '/products',
  image:
    'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=1200&q=75',
}

export const HOME_COLLECTIONS: Collection[] = [
  {
    id: 'col-glow',
    title: 'Glow Edit',
    description: 'Skin that looks lit from within.',
    image:
      'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=900&q=80',
    href: '/products',
  },
  {
    id: 'col-color',
    title: 'Color Ritual',
    description: 'Pigments for everyday presence.',
    image:
      'https://images.unsplash.com/photo-1512496015851-a90fb38ba796?auto=format&fit=crop&w=900&q=80',
    href: '/categories',
  },
  {
    id: 'col-scent',
    title: 'Scent Stories',
    description: 'Fragrance for quiet confidence.',
    image:
      'https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=900&q=80',
    href: '/products',
  },
]

export const HOME_TESTIMONIALS: Testimonial[] = [
  {
    id: 't1',
    name: 'Aisha R.',
    photo:
      'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80',
    rating: 5,
    review: 'The textures feel considered — my shelf finally looks like a ritual, not clutter.',
  },
  {
    id: 't2',
    name: 'Maya K.',
    photo:
      'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=200&q=80',
    rating: 5,
    review: 'Shipping was careful and the products smell exquisite. Already reordering.',
  },
  {
    id: 't3',
    name: 'Priya S.',
    photo:
      'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=200&q=80',
    rating: 4,
    review: 'Love the curation. Every piece feels premium without being loud.',
  },
]

export const HOME_INSTAGRAM: InstagramItem[] = [
  {
    id: 'ig1',
    image:
      'https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=600&q=80',
    alt: 'Beauty flatlay',
    href: 'https://instagram.com',
  },
  {
    id: 'ig2',
    image:
      'https://images.unsplash.com/photo-1512496015851-a90fb38ba796?auto=format&fit=crop&w=600&q=80',
    alt: 'Makeup look',
    href: 'https://instagram.com',
  },
  {
    id: 'ig3',
    image:
      'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=600&q=80',
    alt: 'Skincare',
    href: 'https://instagram.com',
  },
  {
    id: 'ig4',
    image:
      'https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=600&q=80',
    alt: 'Perfume',
    href: 'https://instagram.com',
  },
  {
    id: 'ig5',
    image:
      'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=600&q=80',
    alt: 'Glow',
    href: 'https://instagram.com',
  },
  {
    id: 'ig6',
    image:
      'https://images.unsplash.com/photo-1487412947147-5cebf100ffc2?auto=format&fit=crop&w=600&q=80',
    alt: 'Beauty desk',
    href: 'https://instagram.com',
  },
]

export const STORE_CONTACT = {
  email: 'hello@beautystore.example',
  phone: '+1 (555) 010-2030',
  address: '123 Glow Avenue, Suite 100',
  aboutTitle: 'About BeautyStore',
  aboutDescription: 'Curated beauty products for everyday rituals.',
  copyright: 'BeautyStore. All rights reserved.',
}
