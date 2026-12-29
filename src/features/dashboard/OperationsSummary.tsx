import { lazy, Suspense } from 'react'
import { Card } from '@/components/common/Card'
import { LoadingBlock } from '@/components/common/Spinner'

// Recharts is only needed for this component; avoid loading charts on sign-in and catalog routes.
const Content = lazy(() => import('./OperationsSummaryContent'))

export function OperationsSummary() {
  return <Suspense fallback={<Card><LoadingBlock label="Loading purchase overview…" /></Card>}><Content /></Suspense>
}
