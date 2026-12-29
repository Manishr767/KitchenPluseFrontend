import { CalendarDays, ArrowUpRight, ClipboardList, CheckCircle2, PackageCheck } from 'lucide-react'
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
    <section className="kp-welcome relative mb-6 overflow-hidden rounded-2xl px-6 py-6 text-white sm:px-8 sm:py-7">
      <div className="kp-hero-art" aria-hidden="true">
        <div className="kp-orbit kp-orbit-one"/><div className="kp-orbit kp-orbit-two"/>
        <div className="kp-art-icon kp-art-one"><ClipboardList /></div>
        <div className="kp-art-icon kp-art-two"><CheckCircle2 /></div>
        <div className="kp-art-icon kp-art-three"><PackageCheck /></div>
      </div>
      <div className="relative z-10 max-w-[34rem]">
        <div className="mb-5 flex flex-wrap items-center gap-2 text-xs font-medium text-[#dce6f8]">
          <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1.5">{roleLabel(user.role)}</span>
          <span className="flex items-center gap-1.5"><CalendarDays className="size-3.5" aria-hidden="true"/>{date}</span>
        </div>
        <h1 className="text-[27px] font-semibold leading-tight tracking-[-.035em] sm:text-[34px]">{title}</h1>
        <p className="mt-2 max-w-md text-sm leading-relaxed text-[#e1e9f7]">{description}</p>
        <Link to={action.to} className="kp-hero-action mt-6 inline-flex min-h-11 items-center gap-3 rounded-lg bg-[#f8cf77] px-4 py-2.5 text-sm font-semibold text-[#26233b]">{action.label}<ArrowUpRight className="size-4" aria-hidden="true"/></Link>
      </div>
    </section>
  )
}
