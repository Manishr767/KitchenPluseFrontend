import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { RefreshCw, ChevronRight, Layers3, Clock3, CheckCircle2, FileText } from 'lucide-react'
import { useCurrentUser } from '@/features/auth/useAuth'
import { useBranches } from '@/features/branches/queries'
import { useIngredientRequests } from '@/features/requests/queries'
import { Card } from '@/components/common/Card'
import { EmptyState, ErrorState } from '@/components/common/States'
import { LoadingBlock } from '@/components/common/Spinner'
import { SearchInput } from '@/components/forms/SearchInput'
import { Table, Td, Th } from '@/components/tables/Table'
import { formatDateTime } from '@/utils/format'
import type { IngredientRequest } from '@/api/ingredient-requests.api'

type Filter = 'all' | 'review' | 'approved' | 'other'
const FILTERS = [
  {id:'all' as const,label:'All requests',icon:Layers3,tone:'indigo'},
  {id:'review' as const,label:'Awaiting review',icon:Clock3,tone:'amber'},
  {id:'approved' as const,label:'Approved',icon:CheckCircle2,tone:'jade'},
  {id:'other' as const,label:'Draft / rejected',icon:FileText,tone:'slate'},
]
function category(status:IngredientRequest['status']):Exclude<Filter,'all'> {
  if(status==='SUBMITTED') return 'review'
  if(status==='APPROVED'||status==='PARTIALLY_APPROVED') return 'approved'
  return 'other'
}
const STATUS: Record<IngredientRequest['status'],{label:string;style:string}> = {
  SUBMITTED:{label:'Awaiting review',style:'bg-amber-50 text-amber-800 border-amber-200'},
  APPROVED:{label:'Approved',style:'bg-green-50 text-green-800 border-green-200'},
  PARTIALLY_APPROVED:{label:'Partially approved',style:'bg-blue-50 text-blue-800 border-blue-200'},
  REJECTED:{label:'Rejected',style:'bg-red-50 text-red-700 border-red-200'},
  DRAFT:{label:'Draft',style:'bg-gray-50 text-gray-600 border-gray-200'},
}

export function RequestWorkboard() {
  const user=useCurrentUser()
  const requests=useIngredientRequests()
  const branchStaff=user.role==='BRANCH_STAFF'
  const branches=useBranches(!branchStaff)
  const [filter,setFilter]=useState<Filter>('all')
  const [search,setSearch]=useState('')
  const [branchFilter,setBranchFilter]=useState('')
  const [limit,setLimit]=useState(8)
  const branchNames=useMemo(()=>new Map((branches.data??[]).map(b=>[b.id,b.name])),[branches.data])
  const rows=useMemo(()=>{
    return [...(requests.data??[])].filter(row=>!branchFilter||String(row.branchId)===branchFilter).sort((a,b)=>b.createdAt.localeCompare(a.createdAt))
  },[requests.data,branchFilter])
  const totals=useMemo(()=>({all:rows.length,review:rows.filter(r=>category(r.status)==='review').length,approved:rows.filter(r=>category(r.status)==='approved').length,other:rows.filter(r=>category(r.status)==='other').length}),[rows])
  const term=search.trim().toLowerCase()
  const filtered=rows.filter(r=>(filter==='all'||category(r.status)===filter)&&(!term||String(r.id).includes(term.replace(/^#/,''))||String(r.branchId)===term||branchNames.get(r.branchId)?.toLowerCase().includes(term)))
  return (
    <Card title={branchStaff?'Your requests':'Ingredient request queue'} description={branchStaff?'Track the requests submitted by your branch.':'Select a status to see the requests that need your attention.'} padded={false}
      action={<Link to="/requests" className="whitespace-nowrap text-sm font-medium text-brand-600 hover:underline">Request history</Link>}>
      {requests.isLoading?<LoadingBlock/>:requests.isError?<ErrorState error={requests.error} onRetry={()=>requests.refetch()}/>:<>
        <div className="kp-status-strip grid grid-cols-2 gap-3 p-4 sm:grid-cols-4" aria-label="Request status filters">
          {FILTERS.map(({id,label,icon:Icon,tone})=><button type="button" key={id} aria-pressed={filter===id} onClick={()=>{setFilter(id);setLimit(8)}} data-tone={tone} className="kp-status-tile min-w-0 text-left">
            <span className="kp-tile-icon"><Icon className="size-[18px]" strokeWidth={1.9} aria-hidden="true"/></span>
            <span className="kp-tile-label">{label}</span><span className="kp-tile-value tabular" key={totals[id]}>{totals[id]}</span>
          </button>)}
        </div>
        <div className="flex flex-wrap items-center gap-2 border-y border-gray-200 bg-[#fafbfc] px-4 py-3">
          <SearchInput value={search} onChange={v=>{setSearch(v);setLimit(8)}} placeholder="Search request or branch" label="Search request queue"/>
          {!branchStaff&&<select aria-label="Filter requests by branch" value={branchFilter} onChange={e=>{setBranchFilter(e.target.value);setLimit(8)}} className="h-10 rounded-md border border-gray-300 bg-white px-3 text-sm text-gray-700">
            <option value="">All branches</option>{branches.data?.map(b=><option key={b.id} value={b.id}>{b.name}</option>)}
          </select>}
          <button type="button" onClick={()=>requests.refetch()} disabled={requests.isFetching} className="ml-auto inline-flex h-10 items-center gap-2 rounded-md border border-gray-300 bg-white px-3 text-sm text-gray-700 hover:bg-gray-100" aria-label="Refresh requests"><RefreshCw className={`size-4 ${requests.isFetching?'animate-spin':''}`} aria-hidden="true"/> <span className="hidden sm:inline">Refresh</span></button>
        </div>
        {filtered.length===0?<EmptyState title="No matching requests" description={rows.length?'Change the filters to see more requests.':'New ingredient requests will appear here.'}/>:<Table>
          <thead><tr><Th>Request</Th><Th>Branch</Th><Th>Items</Th><Th>Submitted</Th><Th>Status</Th><Th><span className="sr-only">Action</span></Th></tr></thead>
          <tbody>{filtered.slice(0,limit).map(row=>{
            const review=row.status==='SUBMITTED'&&['ADMIN','CENTRAL_OFFICE_STAFF'].includes(user.role)
            const warehouse=category(row.status)==='approved'&&['ADMIN','WAREHOUSE_MANAGER'].includes(user.role)
            const destination=review?'/approvals':warehouse?'/warehouse':'/requests'
            return <tr key={row.id}>
              <Td className="font-semibold text-gray-900 tabular whitespace-nowrap">REQ-{String(row.id).padStart(4,'0')}</Td>
              <Td className="whitespace-nowrap">{branchNames.get(row.branchId)??`Branch #${row.branchId}`}</Td>
              <Td className="tabular whitespace-nowrap">{row.items.length}</Td>
              <Td className="tabular whitespace-nowrap text-gray-500">{row.submittedAt?formatDateTime(row.submittedAt):'—'}</Td>
              <Td><span className={`inline-flex whitespace-nowrap rounded border px-2 py-1 text-xs font-medium ${STATUS[row.status].style}`}>{STATUS[row.status].label}</span></Td>
              <Td className="text-right"><Link to={destination} className="inline-flex items-center gap-1 whitespace-nowrap text-sm font-medium text-brand-600 hover:underline">{review?'Review queue':warehouse?'Warehouse':'View history'}<ChevronRight className="size-3.5" aria-hidden="true"/></Link></Td>
            </tr>
          })}</tbody>
        </Table>}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-gray-200 px-4 py-3 text-xs text-gray-500">
          <span>Showing {Math.min(filtered.length,limit)} of {filtered.length} matching requests</span>
          {filtered.length>limit&&<button type="button" onClick={()=>setLimit(n=>n+8)} className="font-medium text-brand-600 hover:underline">Show more</button>}
        </div>
      </>}
    </Card>
  )
}
