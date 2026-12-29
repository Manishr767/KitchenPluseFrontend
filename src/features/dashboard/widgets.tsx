import { ArrowUpRight, type LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Spinner } from '@/components/common/Spinner'

export function StatCard({
  label,
  value,
  footnote,
  derived = false,
  icon: Icon,
  to,
  loading,
  error,
}: {
  label: string
  value: number | undefined
  footnote?: ReactNode
  /** True when the number is counted in the browser from a full list rather than returned by the API. */
  derived?: boolean
  icon: LucideIcon
  to?: string
  loading?: boolean
  error?: boolean
}) {
  const body = (
    <div className="kp-surface flex h-full flex-col rounded-2xl border border-gray-200 bg-white p-5 transition-all group-hover:border-brand-200 group-hover:shadow-md">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-gray-600">{label}</p>
        <div className="flex size-10 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
          <Icon className="size-5" strokeWidth={1.7} aria-hidden="true" />
        </div>
      </div>
      <p className="tabular mt-4 text-[34px] leading-none font-semibold tracking-[-.055em] text-gray-900">
        {loading ? <Spinner className="size-6 text-gray-300" /> : error ? '–' : value}
      </p>
      <div className="mt-3 flex min-h-5 flex-wrap items-center gap-2 text-xs text-gray-500">
        {error ? <span className="text-red-600">Couldn’t load</span> : footnote}
        {to && <ArrowUpRight className="ml-auto size-3.5 text-gray-400 group-hover:text-brand-700" aria-hidden="true" />}
        {derived && !loading && !error && (
          <span
            className="rounded bg-gray-100 px-1.5 py-0.5 text-gray-600"
            title="Counted in the browser from the full list returned by the API"
          >
            derived
          </span>
        )}
      </div>
    </div>
  )
  return to ? (
    <Link to={to} className="group block h-full rounded-2xl">
      {body}
    </Link>
  ) : (
    body
  )
}

export function SplitBar({
  label,
  active,
  inactive,
  derived = false,
}: {
  label: string
  active: number
  inactive: number
  derived?: boolean
}) {
  const total = active + inactive
  const pct = total === 0 ? 0 : Math.round((active / total) * 100)
  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between text-sm">
        <span className="font-medium text-gray-800">
          {label}
          {derived && <span className="ml-2 text-xs font-normal text-gray-500">derived</span>}
        </span>
        <span className="tabular text-gray-500">
          {active} active · {inactive} inactive
        </span>
      </div>
      <div
        className="h-2.5 overflow-hidden rounded-full bg-gray-100"
        role="img"
        aria-label={`${label}: ${active} active of ${total}`}
      >
        <div className="h-full rounded-full bg-gradient-to-r from-brand-600 to-brand-500" style={{ width: `${pct}%` }} />
      </div>
    </div>
  )
}

export function PendingModulesNote() {
  return (
    <p className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-xs leading-relaxed text-gray-500">
      Delivery tracking is coming soon. Existing inventory, request and warehouse workflows remain available according to your role.
    </p>
  )
}
