import { LogOut, UserRound, X } from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { useAuth } from '@/features/auth/useAuth'
import { FUTURE_NAV, MAIN_NAV, canSee, type NavItem } from '@/routes/navigation'
import { roleLabel } from '@/utils/format'
import { Brand } from './Brand'

const GROUPS = [
  { title: 'Overview', paths: ['/dashboard', '/branches', '/my-branch'] },
  { title: 'Operations', paths: ['/stock-counting', '/inventory', '/requests', '/approvals', '/warehouse'] },
  { title: 'Management', paths: ['/ingredients', '/units', '/users'] },
]

function SidebarLink({ item, soon = false, onNavigate }: { item: NavItem; soon?: boolean; onNavigate: () => void }) {
  const Icon = item.icon
  return (
    <NavLink
      to={item.to}
      onClick={onNavigate}
      className={({ isActive }) =>
        `kp-sidebar-link group flex min-h-10 items-center gap-3 rounded-md px-3 py-2 text-[14px] transition-colors ${
          isActive ? 'font-semibold text-white'
          : soon ? 'text-gray-500 hover:bg-sidebar-hover hover:text-gray-900'
          : 'text-gray-700 hover:bg-sidebar-hover hover:text-gray-900'
        }`
      }
    >
      <Icon className="size-[18px] shrink-0" strokeWidth={1.8} aria-hidden="true" />
      <span className="flex-1 truncate">{item.label}</span>
      {soon && <span className="rounded-md border border-gray-300 px-1.5 py-0.5 text-[10px] text-gray-600">Soon</span>}
    </NavLink>
  )
}

export function Sidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { user, logout } = useAuth()
  if (!user) return null
  const items = MAIN_NAV.filter((item) => canSee(item, user.role))

  return (
    <>
      {open && <div className="fixed inset-0 z-30 bg-[#211c19]/50 lg:hidden" onClick={onClose} aria-hidden="true" />}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-gray-200 bg-sidebar transition-transform lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-[84px] shrink-0 items-center justify-between border-b border-sidebar-line px-5">
          <Brand />
          <button type="button" onClick={onClose} aria-label="Close menu" className="rounded-md p-1 text-gray-600 hover:bg-sidebar-hover hover:text-gray-900 lg:hidden">
            <X className="size-5" />
          </button>
        </div>

        <nav aria-label="Main navigation" className="kp-navigation flex-1 space-y-5 overflow-y-auto px-3 py-5">
          {GROUPS.map(({ title, paths }) => {
            const visible = items.filter((item) => paths.includes(item.to))
            return visible.length ? (
              <div key={title}>
                <p className="mb-2 px-3 text-[10px] font-medium tracking-[.13em] text-gray-500 uppercase">{title}</p>
                <div className="space-y-1">
                  {visible.map((item) => <SidebarLink key={item.to} item={item} onNavigate={onClose} />)}
                </div>
              </div>
            ) : null
          })}
          <div className="border-t border-sidebar-line pt-4">
            <p className="mb-2 px-3 text-[10px] font-medium tracking-[.13em] text-gray-500 uppercase">Coming soon</p>
            <div className="space-y-1">{FUTURE_NAV.map((item) => <SidebarLink key={item.to} item={item} soon onNavigate={onClose} />)}</div>
          </div>
        </nav>

        <div className="shrink-0 border-t border-sidebar-line p-3">
          <NavLink to="/profile" onClick={onClose} className={({ isActive }) =>
            `flex items-center gap-3 rounded-lg px-3 py-2.5 transition-colors ${isActive ? 'bg-sidebar-hover' : 'hover:bg-sidebar-hover'}`}>
            <div className="grid size-9 shrink-0 place-items-center rounded-full border border-gray-300 bg-sidebar-hover text-gray-700"><UserRound className="size-4" aria-hidden="true" /></div>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-gray-900">{user.name}</p>
              <p className="truncate text-xs text-gray-500">{roleLabel(user.role)}</p>
            </div>
          </NavLink>
          <button type="button" onClick={() => logout()} className="mt-1 flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-gray-600 hover:bg-sidebar-hover hover:text-gray-900">
            <LogOut className="size-[18px]" aria-hidden="true" /> Sign out
          </button>
        </div>
      </aside>
    </>
  )
}
