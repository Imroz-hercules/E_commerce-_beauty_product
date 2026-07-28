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
  offer: 'Summer sale — 30% off selected sets',
  support: 'Support +1 (555) 010-2030',
}

export const HOME_HEROES: HeroSlide[] = [
  {
    id: 'hero-1',
    heading: 'Beauty that feels good',
    description: 'Skincare and makeup chosen for everyday use.',
    ctaLabel: 'Shop now',
    ctaHref: '/products',
    image:
      'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=1600&q=80',
  },
  {
    id: 'hero-2',
    heading: 'Makeup for every day',
    description: 'Easy color and soft finishes you can wear anytime.',
    ctaLabel: 'Shop now',
    ctaHref: '/categories',
    image:
      'https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=1600&q=80',
  },
  {
    id: 'hero-3',
    heading: 'Find your scent',
    description: 'Simple, lasting fragrances for day and night.',
    ctaLabel: 'Shop now',
    ctaHref: '/products',
    image:
      'https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=1600&q=80',
  },
]

export const HOME_OFFER: OfferBannerData = {
  id: 'offer-summer',
  eyebrow: 'Limited time',
  title: 'Summer Sale',
  subtitle: '30% off',
  description: 'Save on selected skincare sets and essentials while stocks last.',
  ctaLabel: 'Shop offers',
  ctaHref: '/products',
  image:
    'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=1200&q=75',
}

export const HOME_COLLECTIONS: Collection[] = [
  {
    id: 'col-glow',
    title: 'Skincare',
    description: 'Products for healthy, glowing skin.',
    image:
      'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=900&q=80',
    href: '/products',
  },
  {
    id: 'col-color',
    title: 'Makeup',
    description: 'Everyday color for lips, eyes, and face.',
    image:
      'https://images.unsplash.com/photo-1512496015851-a90fb38ba796?auto=format&fit=crop&w=900&q=80',
    href: '/categories',
  },
  {
    id: 'col-scent',
    title: 'Fragrance',
    description: 'Light scents for work, home, and evenings.',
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
    review: 'Great products and easy to use. My skincare shelf finally feels organised.',
  },
  {
    id: 't2',
    name: 'Maya K.',
    photo:
      'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=200&q=80',
    rating: 5,
    review: 'Fast delivery and the products smell wonderful. I already ordered again.',
  },
  {
    id: 't3',
    name: 'Priya S.',
    photo:
      'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=200&q=80',
    rating: 4,
    review: 'Nice quality without being too expensive. Everything feels premium.',
  },
]

export const HOME_INSTAGRAM: InstagramItem[] = [
  {
    id: 'ig1',
    image:
      'https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=600&q=80',
    alt: 'Beauty products',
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
    alt: 'Glow products',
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
  aboutDescription: 'Quality beauty products for everyday skincare, makeup, and fragrance.',
  copyright: 'BeautyStore. All rights reserved.',
}
