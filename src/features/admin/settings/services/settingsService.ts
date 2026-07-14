import { settingsApi } from '@/api/settings'
import type { AdminSettings } from '@/features/admin/shared/types'

const DEFAULTS: AdminSettings = {
  general: { storeName: 'BeautyStore', currency: 'INR', timezone: 'Asia/Kolkata', language: 'en' },
  store: { legalName: 'BeautyStore', gstin: '', address: '', supportHours: '9am–6pm' },
  branding: { logoUrl: '', faviconUrl: '', primaryColor: '#C45C7A' },
  email: { fromName: 'BeautyStore', fromEmail: 'hello@beautystore.example', orderNotifications: true },
  social: { instagram: '', facebook: '', youtube: '', twitter: '' },
  seo: { defaultTitle: 'BeautyStore', defaultDescription: 'Curated beauty' },
  contact: { email: 'hello@beautystore.example', phone: '', whatsapp: '' },
  security: { twoFactorRequired: false, sessionTimeoutMinutes: 60 },
  appearance: { theme: 'light', densLayout: false },
}

function applySettings(list: Awaited<ReturnType<typeof settingsApi.list>>): AdminSettings {
  const map = Object.fromEntries(list.map((s) => [s.key, s.value]))
  const get = (key: string, fallback: string) => map[key] ?? fallback
  return {
    general: {
      storeName: get('store_name', DEFAULTS.general.storeName),
      currency: get('currency', DEFAULTS.general.currency),
      timezone: get('timezone', DEFAULTS.general.timezone),
      language: get('language', DEFAULTS.general.language),
    },
    store: {
      legalName: get('legal_name', DEFAULTS.store.legalName),
      gstin: get('gstin', DEFAULTS.store.gstin),
      address: get('address', DEFAULTS.store.address),
      supportHours: get('support_hours', DEFAULTS.store.supportHours),
    },
    branding: {
      logoUrl: get('logo_url', DEFAULTS.branding.logoUrl),
      faviconUrl: get('favicon_url', DEFAULTS.branding.faviconUrl),
      primaryColor: get('primary_color', DEFAULTS.branding.primaryColor),
    },
    email: {
      fromName: get('email_from_name', DEFAULTS.email.fromName),
      fromEmail: get('email_from_email', DEFAULTS.email.fromEmail),
      orderNotifications: get('order_notifications', 'true') === 'true',
    },
    social: {
      instagram: get('social_instagram', DEFAULTS.social.instagram),
      facebook: get('social_facebook', DEFAULTS.social.facebook),
      youtube: get('social_youtube', DEFAULTS.social.youtube),
      twitter: get('social_twitter', DEFAULTS.social.twitter),
    },
    seo: {
      defaultTitle: get('seo_title', DEFAULTS.seo.defaultTitle),
      defaultDescription: get('seo_description', DEFAULTS.seo.defaultDescription),
    },
    contact: {
      email: get('contact_email', DEFAULTS.contact.email),
      phone: get('contact_phone', DEFAULTS.contact.phone),
      whatsapp: get('contact_whatsapp', DEFAULTS.contact.whatsapp),
    },
    security: {
      twoFactorRequired: get('two_factor_required', 'false') === 'true',
      sessionTimeoutMinutes: Number(get('session_timeout_minutes', '60')),
    },
    appearance: {
      theme: (get('theme', 'light') as AdminSettings['appearance']['theme']) || 'light',
      densLayout: get('dense_layout', 'false') === 'true',
    },
  }
}

function flatten(settings: AdminSettings): Record<string, string | null> {
  return {
    store_name: settings.general.storeName,
    currency: settings.general.currency,
    timezone: settings.general.timezone,
    language: settings.general.language,
    legal_name: settings.store.legalName,
    gstin: settings.store.gstin,
    address: settings.store.address,
    support_hours: settings.store.supportHours,
    logo_url: settings.branding.logoUrl,
    favicon_url: settings.branding.faviconUrl,
    primary_color: settings.branding.primaryColor,
    email_from_name: settings.email.fromName,
    email_from_email: settings.email.fromEmail,
    order_notifications: String(settings.email.orderNotifications),
    social_instagram: settings.social.instagram,
    social_facebook: settings.social.facebook,
    social_youtube: settings.social.youtube,
    social_twitter: settings.social.twitter,
    seo_title: settings.seo.defaultTitle,
    seo_description: settings.seo.defaultDescription,
    contact_email: settings.contact.email,
    contact_phone: settings.contact.phone,
    contact_whatsapp: settings.contact.whatsapp,
    two_factor_required: String(settings.security.twoFactorRequired),
    session_timeout_minutes: String(settings.security.sessionTimeoutMinutes),
    theme: settings.appearance.theme,
    dense_layout: String(settings.appearance.densLayout),
  }
}

export const settingsService = {
  async get(): Promise<AdminSettings> {
    try {
      const list = await settingsApi.list()
      return applySettings(list)
    } catch {
      return DEFAULTS
    }
  },

  async save(settings: AdminSettings): Promise<AdminSettings> {
    await settingsApi.update(flatten(settings))
    return settings
  },
}
