import { CalendarDays, ArrowRight } from 'lucide-react'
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
    <header className="kp-workspace-heading">
      <div className="min-w-0">
        <div className="kp-workspace-kicker">
          <span>Restaurant operations</span>
          <span className="kp-kicker-separator" aria-hidden="true" />
          <span>{roleLabel(user.role)}</span>
        </div>
        <h1 className="kp-workspace-title">{title}</h1>
        <p className="kp-workspace-description">{description}</p>
      </div>
      <div className="kp-workspace-actions">
        <span className="kp-workspace-date"><CalendarDays size={15} aria-hidden="true" />{date}</span>
        <Link to={action.to} className="kp-workspace-action">{action.label}<ArrowRight size={16} aria-hidden="true" /></Link>
      </div>
    </header>
  )
}
