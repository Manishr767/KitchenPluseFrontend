import { CalendarDays } from 'lucide-react'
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
  const [date] = useState(() => new Intl.DateTimeFormat(undefined, {month:'short',day:'numeric',year:'numeric'}).format(new Date()))
  return (
    <section className="mb-4 flex flex-wrap items-end justify-between gap-3">
      <div className="min-w-0">
        <p className="mb-1 text-xs font-medium text-gray-500">{roleLabel(user.role)} / Overview</p>
        <h1 className="text-[23px] leading-tight font-semibold tracking-tight text-gray-900">{title}</h1>
        <p className="mt-1 text-sm text-gray-500">{description}</p>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <p className="flex items-center gap-2 text-sm text-gray-500"><CalendarDays className="size-4" aria-hidden="true"/>{date}</p>
        <Link to={action.to} className="inline-flex min-h-9 items-center rounded-full bg-brand-600 px-3.5 py-2 text-sm font-medium text-white hover:bg-brand-700">{action.label}</Link>
      </div>
    </section>
  )
}
