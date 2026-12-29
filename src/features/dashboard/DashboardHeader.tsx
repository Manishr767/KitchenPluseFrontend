import { ArrowUpRight, CalendarDays } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useCurrentUser } from '@/features/auth/useAuth'
import type { Role } from '@/types'
import { roleLabel } from '@/utils/format'

const ACTIONS: Record<Role, { to: string; label: string }> = {
  ADMIN: { to: '/inventory', label: 'View inventory' },
  BRANCH_STAFF: { to: '/stock-counting', label: 'Count stock' },
  CENTRAL_OFFICE_STAFF: { to: '/approvals', label: 'Review requests' },
  WAREHOUSE_MANAGER: { to: '/warehouse', label: 'Open warehouse' },
  DELIVERY_PERSON: { to: '/ingredients', label: 'View ingredients' },
}

export function DashboardHeader({ title, description }: { title: string; description: string }) {
  const user = useCurrentUser()
  const action = ACTIONS[user.role]
  const [date] = useState(() => new Intl.DateTimeFormat(undefined, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' }).format(new Date()))
  return (
    <section className="kp-dashboard-banner mb-6 rounded-2xl px-5 py-6 text-white sm:px-7 sm:py-7">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="flex items-center gap-2 text-[11px] font-medium tracking-[.15em] text-[#f0bd76] uppercase"><span className="size-1.5 rounded-full bg-[#f0bd76]" />{roleLabel(user.role)} workspace</p>
        <p className="flex items-center gap-2 text-xs text-[#d4e4d8]"><CalendarDays className="size-4" aria-hidden="true" />{date}</p>
      </div>
      <div className="flex flex-wrap items-end justify-between gap-5">
        <div className="min-w-0">
          <h1 className="text-2xl leading-tight font-semibold tracking-[-.04em] break-words sm:text-[32px]">{title}</h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#d4e4d8]">{description}</p>
        </div>
        <Link to={action.to} className="inline-flex min-h-10 shrink-0 items-center gap-2 rounded-lg bg-[#f0bd76] px-4 py-2 text-sm font-semibold text-[#172d25] transition-colors hover:bg-[#f6d097]">{action.label}<ArrowUpRight className="size-4" aria-hidden="true" /></Link>
      </div>
    </section>
  )
}
