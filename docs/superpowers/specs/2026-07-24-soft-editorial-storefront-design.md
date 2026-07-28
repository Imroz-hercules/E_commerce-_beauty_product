# Soft Editorial Storefront Redesign

**Date:** 2026-07-24 (updated 2026-07-27)  
**Direction:** Minimal luxury — matches `screen.png` reference  
**Scope:** Full customer site — Home, catalog, PDP, cart/wishlist, auth, checkout  
**Out of scope:** Admin panel visual redesign

## Visual identity (reference)

- **Mood:** Minimal, airy, high-end beauty
- **Background:** Ivory `#FAF8F5`
- **Ink / CTA:** Near-black `#111111` rectangular buttons, uppercase tracking
- **Typography:** Fraunces (display) + Figtree (UI)
- **Chrome:** Sharp corners, thin borders, generous whitespace

## Layout

### Header
- Desktop: left nav (Shop All / Collections / The Ritual / Heritage) · centered logo · right icons (search, wishlist, bag, account)
- Mobile: hamburger left · logo center · search + bag right; nav drawer with collections

### Hero
- Full-bleed image, soft light veil
- Centered headline + short line + black CTA (“Shop the collection”)
- Mobile: scaled type, same composition, safe padding

### Curated Signatures
- Centered serif title
- Product grid: 2 columns mobile → 4 desktop
- Minimal cards: image, name, price (centered)
- Underlined “View full collection” below grid

## Mobile rules
- Touch targets ≥ 40px for header icons
- Product grids never single-column on phones (2-up)
- Containers use `px-5` on small screens
- Auth / cart / listing inherit same tokens and type scale
