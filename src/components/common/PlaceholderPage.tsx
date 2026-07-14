import type { ReactNode } from 'react'
import { PageContainer } from '@/components/common/PageContainer'
import { PageHeader } from '@/components/common/PageHeader'
import type { BreadcrumbItem } from '@/components/ui/Breadcrumb'
import { Card, CardContent } from '@/components/ui/Card'

interface PlaceholderPageProps {
  title: string
  description?: string
  breadcrumbs?: BreadcrumbItem[]
  showBack?: boolean
  actions?: ReactNode
  children?: ReactNode
}

export function PlaceholderPage({
  title,
  description = 'This page is a structural placeholder. Content will be added in a later phase.',
  breadcrumbs,
  showBack = false,
  actions,
  children,
}: PlaceholderPageProps) {
  return (
    <PageContainer>
      <PageHeader
        title={title}
        description={description}
        breadcrumbs={breadcrumbs}
        showBack={showBack}
        actions={actions}
      />
      <Card>
        <CardContent>
          {children ?? (
            <p>
              Placeholder content for <strong className="text-text">{title}</strong>. Navigation and
              layout are active; business features are not implemented yet.
            </p>
          )}
        </CardContent>
      </Card>
    </PageContainer>
  )
}
