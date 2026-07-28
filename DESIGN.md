---
name: Ethereal Essence
colors:
  surface: '#fbf9f8'
  surface-dim: '#dbdad9'
  surface-bright: '#fbf9f8'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f5f3f3'
  surface-container: '#efeded'
  surface-container-high: '#e9e8e7'
  surface-container-highest: '#e4e2e2'
  on-surface: '#1b1c1c'
  on-surface-variant: '#444748'
  inverse-surface: '#303031'
  inverse-on-surface: '#f2f0f0'
  outline: '#747878'
  outline-variant: '#c4c7c7'
  surface-tint: '#5f5e5e'
  primary: '#000000'
  on-primary: '#ffffff'
  primary-container: '#1c1b1b'
  on-primary-container: '#858383'
  inverse-primary: '#c8c6c5'
  secondary: '#5f5e5b'
  on-secondary: '#ffffff'
  secondary-container: '#e5e2dd'
  on-secondary-container: '#656461'
  tertiary: '#000000'
  on-tertiary: '#ffffff'
  tertiary-container: '#2d1509'
  on-tertiary-container: '#a27b6a'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#e5e2e1'
  primary-fixed-dim: '#c8c6c5'
  on-primary-fixed: '#1c1b1b'
  on-primary-fixed-variant: '#474746'
  secondary-fixed: '#e5e2dd'
  secondary-fixed-dim: '#c8c6c2'
  on-secondary-fixed: '#1c1c19'
  on-secondary-fixed-variant: '#474743'
  tertiary-fixed: '#ffdbcc'
  tertiary-fixed-dim: '#eabdaa'
  on-tertiary-fixed: '#2d1509'
  on-tertiary-fixed-variant: '#5f3f31'
  background: '#fbf9f8'
  on-background: '#1b1c1c'
  surface-variant: '#e4e2e2'
typography:
  display-lg:
    fontFamily: Playfair Display
    fontSize: 64px
    fontWeight: '600'
    lineHeight: '1.1'
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Playfair Display
    fontSize: 48px
    fontWeight: '500'
    lineHeight: '1.2'
  headline-lg-mobile:
    fontFamily: Playfair Display
    fontSize: 32px
    fontWeight: '500'
    lineHeight: '1.2'
  headline-md:
    fontFamily: Playfair Display
    fontSize: 24px
    fontWeight: '500'
    lineHeight: '1.3'
  body-lg:
    fontFamily: Hanken Grotesk
    fontSize: 18px
    fontWeight: '400'
    lineHeight: '1.6'
  body-md:
    fontFamily: Hanken Grotesk
    fontSize: 16px
    fontWeight: '400'
    lineHeight: '1.6'
  label-md:
    fontFamily: Hanken Grotesk
    fontSize: 14px
    fontWeight: '600'
    lineHeight: '1.2'
    letterSpacing: 0.05em
  label-sm:
    fontFamily: Hanken Grotesk
    fontSize: 12px
    fontWeight: '500'
    lineHeight: '1.2'
rounded:
  sm: 0.125rem
  DEFAULT: 0.25rem
  md: 0.375rem
  lg: 0.5rem
  xl: 0.75rem
  full: 9999px
spacing:
  unit: 4px
  gutter: 24px
  margin-mobile: 20px
  margin-desktop: 80px
  section-gap: 120px
---

## Brand & Style

This design system embodies the intersection of quiet luxury and modern minimalism. It is designed for a discerning, high-end audience that values intentionality, purity, and sophistication. The visual language moves away from the "clutter" of traditional retail, instead adopting an editorial perspective where the product is treated as art.

The aesthetic follows a **Minimalist** approach with a focus on:
- **Spatial Luxury:** Utilizing expansive whitespace (negative space) to allow product photography to breathe.
- **Editorial Typography:** High-contrast pairings that evoke the feeling of a premium fashion magazine.
- **Tactile Softness:** Subdued color transitions and subtle shadows that mimic natural light on skin or fine materials.
- **Precision:** A strict adherence to grid-based alignment balanced by fluid, organic transitions.

## Colors

The palette is rooted in skin-inspired neutrals and sophisticated shadows.

- **Primary (Deep Charcoal):** Used for typography and structural borders to provide sharp definition.
- **Secondary (Cream/Soft Beige):** The foundational surface color. It is warmer than pure white, providing a soft, human touch.
- **Tertiary (Muted Rose Gold):** An accent reserved for specific calls to action, active states, or subtle highlighting. It adds a layer of warmth without breaking the minimalist harmony.
- **Neutral (Slate Gray):** Utilized for secondary text, metadata, and disabled states to ensure clear visual hierarchy.

Backgrounds should primarily use the soft beige (`#F9F6F1`) to reduce eye strain and feel more premium than a clinical white.

## Typography

The typography system relies on the tension between the classic, high-contrast serifs of **Playfair Display** and the clean, geometric precision of **Hanken Grotesk**.

- **Headlines:** Use Playfair Display. For large display titles, use negative letter spacing to create a compact, high-fashion look.
- **Body & UI:** Use Hanken Grotesk. Its generous x-height and open apertures ensure readability even at small sizes.
- **Labels:** Always use Hanken Grotesk in Uppercase with slight letter spacing (tracking) to denote status, categories, or navigation items.

## Layout & Spacing

The layout philosophy is built on a **Fixed Grid** with generous margins to create an "enclave" of content.

- **Desktop (1440px+):** A 12-column grid with 80px side margins. Large section gaps (120px+) are used to separate different product stories or collections.
- **Tablet (768px - 1024px):** 8-column grid with 40px margins.
- **Mobile (<768px):** 4-column grid with 20px margins.

Spacing should be used to create focus. Avoid crowding elements; if in doubt, increase the padding. All spacing units are multiples of 4px to maintain a rhythmic baseline.

## Elevation & Depth

To maintain a minimalist and high-end feel, this design system avoids heavy shadows. 

- **Tonal Layering:** Depth is primarily communicated through subtle shifts in background color (e.g., a card using a slightly lighter or darker beige than the main surface).
- **Ambient Shadows:** Where elevation is required (like a floating shopping bag or a dropdown), use "Whisper Shadows"—extremely soft, large-radius blurs with very low opacity (3-5%) and a slight tint of the tertiary color to prevent them from looking "dirty."
- **Ghost Borders:** Use 1px solid lines in a very light neutral (`#E5E5E5`) to define sections without adding visual weight.

## Shapes

The shape language is **Soft**, leaning toward sharp edges to maintain an architectural, premium feel.

- **Primary UI (Buttons/Inputs):** 0.25rem (4px) corner radius. This provides just enough softness to feel approachable while remaining disciplined.
- **Product Cards:** Should remain sharp (0px) or use the same 4px radius to align with the UI components.
- **Decorative Elements:** Occasional use of perfect circles for "featured" callouts or color swatches.

## Components

### Buttons
- **Primary:** Solid Deep Charcoal background with Cream text. Rectangular with 4px radius. No icons, or a very thin line arrow.
- **Secondary:** Transparent background with a 1px Deep Charcoal border. 
- **Tertiary (Text-only):** Underlined text in Hanken Grotesk Medium, using the Rose Gold accent on hover.

### Input Fields
- Underline style preferred over boxed style for a cleaner look. 
- Floating labels in `label-sm` typography. 
- Focused state transitions the underline color to Rose Gold.

### Cards (Product)
- No borders or shadows by default. 
- Focus on full-bleed imagery. 
- Typography is center-aligned beneath the image.

### Chips/Filters
- Pills with a 1px border. When active, fill with a soft Rose Gold tint and remove the border.

### Navigation
- Top-aligned, persistent but minimal. Use high-quality icons with a 1px stroke weight to match the refined typography.