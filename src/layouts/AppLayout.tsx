import { ChevronRight, Menu } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, Outlet, useLocation } from 'react-router-dom'
import { Sidebar } from '@/components/layout/Sidebar'
import { Brand } from '@/components/layout/Brand'
import { useCurrentUser } from '@/features/auth/useAuth'
import { FUTURE_NAV, MAIN_NAV } from '@/routes/navigation'
import { roleLabel } from '@/utils/format'
import { useProfilePhoto } from '@/features/auth/profilePhoto'
import { ProfileAvatar } from '@/components/common/ProfileAvatar'

export function AppLayout() {
  const [menuOpen, setMenuOpen] = useState(false)
  const user = useCurrentUser()
  const photo = useProfilePhoto()
  const { pathname } = useLocation()
  const section = '/' + pathname.split('/')[1]
  const label = [...MAIN_NAV, ...FUTURE_NAV].find((item) => item.to === section)?.label ?? (section === '/profile' ? 'Profile' : 'Workspace')
  useEffect(() => {
    if (!menuOpen) return
    const closeOnEscape = (event: KeyboardEvent) => { if (event.key === 'Escape') setMenuOpen(false) }
    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [menuOpen])

  return (
    <div className="min-h-full bg-page">
      <a href="#workspace-content" className="sr-only z-50 rounded-lg bg-white px-4 py-2 focus:not-sr-only focus:fixed focus:top-2 focus:left-2">Skip to content</a>
      <Sidebar open={menuOpen} onClose={() => setMenuOpen(false)} />
      <div className="min-w-0 lg:pl-56">
        <header className="sticky top-0 z-20 flex min-h-14 items-center justify-between gap-3 border-b border-gray-200 bg-white px-4 backdrop-blur-sm sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button type="button" onClick={() => setMenuOpen(true)} aria-label="Open menu" aria-expanded={menuOpen}
              className="grid size-10 shrink-0 place-items-center rounded-lg border border-gray-200 text-gray-700 hover:bg-gray-50 lg:hidden"><Menu className="size-5" /></button>
            <div className="lg:hidden"><Brand /></div>
            <div className="hidden min-w-0 items-center gap-2 text-sm lg:flex">
              <span className="text-gray-500">Workspace</span>
              <ChevronRight className="size-4 text-gray-400" aria-hidden="true" />
              <span className="truncate font-medium text-gray-800">{label}</span>
            </div>
          </div>
          <Link to="/profile" aria-label="Your profile" className="flex shrink-0 items-center gap-2 rounded-lg p-1.5 hover:bg-gray-50">
            <span className="hidden text-right sm:block"><span className="block max-w-40 truncate text-sm font-semibold text-gray-800">{user.name}</span><span className="block text-[11px] text-gray-500">{roleLabel(user.role)}</span></span>
            <ProfileAvatar name={user.name} dataUrl={photo.data?.dataUrl} className="size-9 text-xs"/>
          </Link>
        </header>
        <main id="workspace-content" tabIndex={-1} className="mx-auto max-w-[1600px] px-4 py-5 outline-none sm:px-6 lg:px-5 lg:py-5">
          <div className="kp-page-enter" key={pathname}><Outlet /></div>
        </main>
      </div>
    </div>
  )
}
