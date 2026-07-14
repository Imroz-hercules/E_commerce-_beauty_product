import { useCallback, useEffect, useState } from 'react'
import {
  AdminPage,
  AdminCard,
  type AdminSettings,
} from '@/features/admin/shared'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Textarea } from '@/components/ui/Textarea'
import { ImageUploadField } from '@/components/admin/ImageUploadField'
import { toast } from '@/store'
import { ROUTES } from '@/constants'
import { cn } from '@/utils'
import { settingsService } from '../services/settingsService'

const TABS = [
  'General',
  'Store',
  'Branding',
  'Email',
  'Social',
  'SEO',
  'Contact',
  'Security',
  'Appearance',
] as const

type Tab = (typeof TABS)[number]

export function SettingsPage() {
  const [tab, setTab] = useState<Tab>('General')
  const [form, setForm] = useState<AdminSettings | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const refresh = useCallback(async () => {
    setLoading(true)
    setForm(await settingsService.get())
    setLoading(false)
  }, [])

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void refresh()
    }, 0)
    return () => window.clearTimeout(timer)
  }, [refresh])

  const handleSave = async () => {
    if (!form) return
    setSaving(true)
    try {
      const saved = await settingsService.save(form)
      setForm(saved)
      toast({ title: 'Settings saved', variant: 'success' })
    } finally {
      setSaving(false)
    }
  }

  if (loading || !form) {
    return (
      <AdminPage
        title="Settings"
        breadcrumbs={[{ label: 'Admin', href: ROUTES.ADMIN_DASHBOARD }, { label: 'Settings' }]}
      >
        <p className="text-sm text-text-muted">Loading settings…</p>
      </AdminPage>
    )
  }

  return (
    <AdminPage
      title="Settings"
      description="Configure storefront identity, notifications, and security."
      breadcrumbs={[{ label: 'Admin', href: ROUTES.ADMIN_DASHBOARD }, { label: 'Settings' }]}
      actions={
        <Button type="button" size="sm" onClick={() => void handleSave()} disabled={saving}>
          {saving ? 'Saving…' : 'Save changes'}
        </Button>
      }
    >
      <div className="flex flex-col gap-4 lg:flex-row">
        <nav className="flex shrink-0 flex-wrap gap-1 lg:w-44 lg:flex-col">
          {TABS.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setTab(item)}
              className={cn(
                'rounded-md px-3 py-2 text-left text-sm font-medium transition-colors',
                tab === item
                  ? 'bg-primary-light text-primary'
                  : 'text-text-muted hover:bg-gray-50 hover:text-text',
              )}
            >
              {item}
            </button>
          ))}
        </nav>

        <AdminCard title={tab} className="min-w-0 flex-1">
          {tab === 'General' ? (
            <div className="grid gap-3 sm:grid-cols-2">
              <Input
                label="Store name"
                value={form.general.storeName}
                onChange={(e) =>
                  setForm({ ...form, general: { ...form.general, storeName: e.target.value } })
                }
              />
              <Input
                label="Currency"
                value={form.general.currency}
                onChange={(e) =>
                  setForm({ ...form, general: { ...form.general, currency: e.target.value } })
                }
              />
              <Input
                label="Timezone"
                value={form.general.timezone}
                onChange={(e) =>
                  setForm({ ...form, general: { ...form.general, timezone: e.target.value } })
                }
              />
              <Input
                label="Language"
                value={form.general.language}
                onChange={(e) =>
                  setForm({ ...form, general: { ...form.general, language: e.target.value } })
                }
              />
            </div>
          ) : null}

          {tab === 'Store' ? (
            <div className="grid gap-3 sm:grid-cols-2">
              <Input
                label="Legal name"
                value={form.store.legalName}
                onChange={(e) =>
                  setForm({ ...form, store: { ...form.store, legalName: e.target.value } })
                }
              />
              <Input
                label="GSTIN"
                value={form.store.gstin}
                onChange={(e) =>
                  setForm({ ...form, store: { ...form.store, gstin: e.target.value } })
                }
              />
              <div className="sm:col-span-2">
                <Textarea
                  label="Address"
                  value={form.store.address}
                  onChange={(e) =>
                    setForm({ ...form, store: { ...form.store, address: e.target.value } })
                  }
                />
              </div>
              <Input
                label="Support hours"
                value={form.store.supportHours}
                onChange={(e) =>
                  setForm({ ...form, store: { ...form.store, supportHours: e.target.value } })
                }
              />
            </div>
          ) : null}

          {tab === 'Branding' ? (
            <div className="grid gap-4 sm:grid-cols-2">
              <ImageUploadField
                label="Store logo"
                value={form.branding.logoUrl}
                onChange={(logoUrl) =>
                  setForm({ ...form, branding: { ...form.branding, logoUrl } })
                }
                folder="branding"
              />
              <ImageUploadField
                label="Favicon"
                value={form.branding.faviconUrl}
                onChange={(faviconUrl) =>
                  setForm({ ...form, branding: { ...form.branding, faviconUrl } })
                }
                folder="branding"
              />
              <Input
                label="Primary color"
                value={form.branding.primaryColor}
                onChange={(e) =>
                  setForm({ ...form, branding: { ...form.branding, primaryColor: e.target.value } })
                }
              />
            </div>
          ) : null}

          {tab === 'Email' ? (
            <div className="grid gap-3 sm:grid-cols-2">
              <Input
                label="From name"
                value={form.email.fromName}
                onChange={(e) =>
                  setForm({ ...form, email: { ...form.email, fromName: e.target.value } })
                }
              />
              <Input
                label="From email"
                value={form.email.fromEmail}
                onChange={(e) =>
                  setForm({ ...form, email: { ...form.email, fromEmail: e.target.value } })
                }
              />
              <label className="flex items-center gap-2 text-sm sm:col-span-2">
                <input
                  type="checkbox"
                  checked={form.email.orderNotifications}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      email: { ...form.email, orderNotifications: e.target.checked },
                    })
                  }
                />
                Order notifications
              </label>
            </div>
          ) : null}

          {tab === 'Social' ? (
            <div className="grid gap-3 sm:grid-cols-2">
              <Input
                label="Instagram"
                value={form.social.instagram}
                onChange={(e) =>
                  setForm({ ...form, social: { ...form.social, instagram: e.target.value } })
                }
              />
              <Input
                label="Facebook"
                value={form.social.facebook}
                onChange={(e) =>
                  setForm({ ...form, social: { ...form.social, facebook: e.target.value } })
                }
              />
              <Input
                label="YouTube"
                value={form.social.youtube}
                onChange={(e) =>
                  setForm({ ...form, social: { ...form.social, youtube: e.target.value } })
                }
              />
              <Input
                label="Twitter / X"
                value={form.social.twitter}
                onChange={(e) =>
                  setForm({ ...form, social: { ...form.social, twitter: e.target.value } })
                }
              />
            </div>
          ) : null}

          {tab === 'SEO' ? (
            <div className="space-y-3">
              <Input
                label="Default title"
                value={form.seo.defaultTitle}
                onChange={(e) =>
                  setForm({ ...form, seo: { ...form.seo, defaultTitle: e.target.value } })
                }
              />
              <Textarea
                label="Default description"
                value={form.seo.defaultDescription}
                onChange={(e) =>
                  setForm({ ...form, seo: { ...form.seo, defaultDescription: e.target.value } })
                }
              />
            </div>
          ) : null}

          {tab === 'Contact' ? (
            <div className="grid gap-3 sm:grid-cols-2">
              <Input
                label="Email"
                value={form.contact.email}
                onChange={(e) =>
                  setForm({ ...form, contact: { ...form.contact, email: e.target.value } })
                }
              />
              <Input
                label="Phone"
                value={form.contact.phone}
                onChange={(e) =>
                  setForm({ ...form, contact: { ...form.contact, phone: e.target.value } })
                }
              />
              <Input
                label="WhatsApp"
                value={form.contact.whatsapp}
                onChange={(e) =>
                  setForm({ ...form, contact: { ...form.contact, whatsapp: e.target.value } })
                }
              />
            </div>
          ) : null}

          {tab === 'Security' ? (
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="flex items-center gap-2 text-sm sm:col-span-2">
                <input
                  type="checkbox"
                  checked={form.security.twoFactorRequired}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      security: { ...form.security, twoFactorRequired: e.target.checked },
                    })
                  }
                />
                Require two-factor authentication
              </label>
              <Input
                label="Session timeout (minutes)"
                type="number"
                value={String(form.security.sessionTimeoutMinutes)}
                onChange={(e) =>
                  setForm({
                    ...form,
                    security: {
                      ...form.security,
                      sessionTimeoutMinutes: Number(e.target.value) || 0,
                    },
                  })
                }
              />
            </div>
          ) : null}

          {tab === 'Appearance' ? (
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="appearance-theme" className="text-sm font-medium text-text">
                  Theme
                </label>
                <select
                  id="appearance-theme"
                  className="h-10 rounded-md border border-border bg-surface px-3 text-sm"
                  value={form.appearance.theme}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      appearance: {
                        ...form.appearance,
                        theme: e.target.value as AdminSettings['appearance']['theme'],
                      },
                    })
                  }
                >
                  <option value="light">Light</option>
                  <option value="dark">Dark</option>
                  <option value="system">System</option>
                </select>
              </div>
              <label className="flex items-center gap-2 self-end pb-2 text-sm">
                <input
                  type="checkbox"
                  checked={form.appearance.densLayout}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      appearance: { ...form.appearance, densLayout: e.target.checked },
                    })
                  }
                />
                Dense layout
              </label>
            </div>
          ) : null}
        </AdminCard>
      </div>
    </AdminPage>
  )
}
