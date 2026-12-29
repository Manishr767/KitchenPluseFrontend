import { ArrowUpRight, CalendarDays, Boxes, ClipboardList, ShieldCheck, Truck, ClipboardCheck, LockKeyhole } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useCurrentUser } from '@/features/auth/useAuth'
import { MAIN_NAV, canSee } from '@/routes/navigation'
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
  const { role } = useCurrentUser()
  const action = ACTIONS[role]
  const [date] = useState(() => new Intl.DateTimeFormat(undefined, {weekday:'long', month:'short', day:'numeric'}).format(new Date()))
  const stations = [
    { to:role==='BRANCH_STAFF'?'/stock-counting':'/inventory', title:role==='BRANCH_STAFF'?'Count stock':'Inventory board', detail:'Know what is on hand', owner:'Branch', Icon:role==='BRANCH_STAFF'?ClipboardCheck:Boxes },
    { to:'/requests',title:'Ingredient orders',detail:'Ask for replenishment',owner:'Branch / office',Icon:ClipboardList },
    { to:'/approvals',title:'Approval desk',detail:'Review requested amounts',owner:'Central office',Icon:ShieldCheck },
    { to:'/warehouse',title:'Dispatch bay',detail:'Prepare and send stock',owner:'Warehouse',Icon:Truck },
  ]

  return (
    <>
      <section className="kp-dashboard-banner mb-5 pb-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <p className="flex items-center gap-2 text-[12px] font-semibold tracking-[.14em] text-brand-700 uppercase"><span className="inline-block rounded-sm bg-[#f47b40] px-1.5 py-0.5 text-[10px] text-gray-900">KP</span> {roleLabel(role)} · Control room</p>
          <p className="flex items-center gap-2 text-sm font-medium text-gray-600"><CalendarDays className="size-4" aria-hidden="true" />{date}</p>
        </div>
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div className="min-w-0">
            <h1 className="max-w-3xl text-[32px] leading-[1.08] font-semibold tracking-[-.055em] break-words sm:text-[44px]">{title}</h1>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-gray-600">{description}</p>
          </div>
          <Link to={action.to} className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-md bg-[#f47b40] px-4 py-2.5 text-sm font-semibold text-gray-900 transition-colors hover:bg-[#df6b35]">{action.label}<ArrowUpRight className="size-4" aria-hidden="true" /></Link>
        </div>
      </section>
      <section aria-label="Restaurant supply workflow" className="kp-pass mb-7 rounded-xl border border-[#211c19] p-4 pb-6 text-white sm:p-6 sm:pb-8">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="mb-1 text-[10px] font-semibold tracking-[.18em] text-[#f47b40] uppercase">The supply line</p>
            <h2 className="text-[23px] font-semibold tracking-tight">From kitchen to warehouse</h2>
          </div>
          <p className="max-w-[210px] text-xs leading-relaxed text-[#c5b9ac]">Select a station to work. Other stations show who manages them.</p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {stations.map(({to,title,detail,owner,Icon},i)=>{
            const nav=MAIN_NAV.find(item=>item.to===to)
            const available=nav!==undefined && canSee(nav,role)
            const content=<>
              <div className="mb-3 flex items-center justify-between gap-2">
                <span className="tabular text-[12px] font-semibold tracking-wide text-gray-500">STEP 0{i+1}</span>
                {available?<ArrowUpRight className="size-4 shrink-0 text-brand-700" aria-hidden="true" />:<LockKeyhole className="size-4 shrink-0 text-gray-400" aria-hidden="true" />}
              </div>
              <Icon className="mb-2 size-6 text-gray-800" strokeWidth={1.7} aria-hidden="true" />
              <p className="text-[16px] font-semibold tracking-tight text-gray-900">{title}</p>
              <p className="mt-1 text-[12px] leading-snug text-gray-500">{detail}</p>
              <p className="mt-3 border-t border-dashed border-gray-300 pt-2 text-xs font-medium text-gray-600">{available?'Open station':owner}</p>
            </>
            const style='kp-ticket block min-w-0 bg-[#fdfaf5] px-4 pt-3 pb-2 text-gray-900'
            return available?<Link key={to} to={to} className={style+' hover:bg-[#fff1e7] focus-visible:outline-[#f47b40]'}>{content}</Link>:<div key={to} className={style+' opacity-75'}>{content}</div>
          })}
        </div>
      </section>
    </>
  )
}
