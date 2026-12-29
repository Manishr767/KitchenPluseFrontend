import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Bar, BarChart, CartesianGrid, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
import { Card } from '@/components/common/Card'
import { ErrorState, EmptyState } from '@/components/common/States'
import { LoadingBlock } from '@/components/common/Spinner'
import { useIngredientRequests } from '@/features/requests/queries'
import { useBranches } from '@/features/branches/queries'
import { useCurrentUser } from '@/features/auth/useAuth'
import { parseApiDate } from '@/utils/format'
import type { IngredientRequest } from '@/api/ingredient-requests.api'

type Period='all'|'7'|'30'
const PERIODS: {id:Period;label:string}[]=[{id:'all',label:'All time'},{id:'7',label:'Last 7 days'},{id:'30',label:'Last 30 days'}]
const COLORS={submitted:'#e9a143',approved:'#299b80',partial:'#398db9',rejected:'#ac6aa8',draft:'#b8c6c0'}
const dateKey=(r:IngredientRequest)=> (r.submittedAt??r.createdAt).slice(0,10)
function ago(date:Date, days:number){const copy=new Date(date); copy.setDate(copy.getDate()-days);return copy}
function reducedMotion(){return typeof window.matchMedia==='function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches}

export default function OperationsSummaryContent(){
  const user=useCurrentUser()
  const isBranch=user.role==='BRANCH_STAFF'
  const requests=useIngredientRequests()
  const branches=useBranches(!isBranch)
  const [period,setPeriod]=useState<Period>('all')
  const [now]=useState(()=>new Date())
  const [motion]=useState(()=>!reducedMotion())
  const branchNames=useMemo(()=>new Map((branches.data??[]).map(b=>[b.id,b.name])),[branches.data])
  const rows=useMemo(()=>{
    const floor=period==='all'?null:ago(now,Number(period)-1)
    if(floor)floor.setHours(0,0,0,0)
    return (requests.data??[]).filter(r=>!floor||(parseApiDate(r.submittedAt??r.createdAt)?.getTime()??0)>=floor.getTime())
  },[requests.data,period,now])
  const summary=useMemo(()=>{
    const pending=rows.filter(r=>r.status==='SUBMITTED').length
    const approved=rows.filter(r=>r.status==='APPROVED').length
    const partial=rows.filter(r=>r.status==='PARTIALLY_APPROVED').length
    const rejected=rows.filter(r=>r.status==='REJECTED').length
    const draft=rows.filter(r=>r.status==='DRAFT').length
    const byDay=new Map<string,{date:string;review:number;approved:number;other:number}>()
    const byBranch=new Map<number,number>()
    for(const r of rows){
      const key=dateKey(r)
      const day=byDay.get(key)??{date:key,review:0,approved:0,other:0}
      if(r.status==='SUBMITTED')day.review++
      else if(r.status==='APPROVED'||r.status==='PARTIALLY_APPROVED')day.approved++
      else day.other++
      byDay.set(key,day)
      byBranch.set(r.branchId,(byBranch.get(r.branchId)??0)+1)
    }
    const trend=Array.from(byDay.values()).sort((a,b)=>a.date.localeCompare(b.date)).slice(-14).map(d=>({...d,label:d.date.slice(5)}))
    const ranking=Array.from(byBranch.entries()).sort((a,b)=>b[1]-a[1]).map(([id,count])=>({id,label:branchNames.get(id)??`Branch #${id}`,count}))
    return {pending,approved,partial,rejected,draft,trend,ranking,distribution:[
      {name:'Awaiting review',value:pending,color:COLORS.submitted},
      {name:'Approved',value:approved,color:COLORS.approved},
      {name:'Partially approved',value:partial,color:COLORS.partial},
      {name:'Rejected',value:rejected,color:COLORS.rejected},
      {name:'Draft',value:draft,color:COLORS.draft},
    ]}
  },[rows,branchNames])
  return (
    <section aria-label="Purchasing overview" className="kp-analytics mb-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex flex-wrap gap-1 rounded-full border border-gray-200 bg-white p-1">
          {PERIODS.map(({id,label})=><button key={id} type="button" aria-pressed={period===id} onClick={()=>setPeriod(id)} className="kp-filter-pill rounded-full px-4 py-1.5 text-xs font-medium text-gray-600 hover:bg-brand-50">{label}</button>)}
        </div>
        <span className="text-xs text-gray-500">{isBranch?'Your branch':'All branches'} · request activity</span>
      </div>
      {requests.isLoading?<Card><LoadingBlock/></Card>:requests.isError?<Card><ErrorState error={requests.error} onRetry={()=>requests.refetch()}/></Card>:
      <div className="grid items-stretch gap-3 md:grid-cols-2 xl:grid-cols-3">
        <Card title="Request summary" action={<Link to="/requests" className="text-xs font-medium text-brand-700 hover:underline">Order history</Link>}>
          <div className="mb-3 grid grid-cols-3 gap-2">
            {[{label:'Requests',number:rows.length},{label:'Pending review',number:summary.pending},{label:'Approved',number:summary.approved+summary.partial}].map(m=><div key={m.label} className="min-w-0 rounded-sm border border-gray-200 px-2 py-2"><p className="text-[11px] leading-tight text-gray-500">{m.label}</p><p className="tabular mt-1 text-xl font-medium text-[#267daf]">{m.number}</p></div>)}
          </div>
          {summary.trend.length?<div className="h-44" aria-label="Request volume by day" role="img"><ResponsiveContainer width="100%" height="100%">
            <BarChart data={summary.trend} margin={{left:-15,right:5,top:7,bottom:3}} barGap={2}>
              <CartesianGrid vertical={false} stroke="#e4ebe8" />
              <XAxis dataKey="label" fontSize={10} axisLine={false} tickLine={false}/>
              <YAxis allowDecimals={false} fontSize={10} axisLine={false} tickLine={false}/>
              <Tooltip labelFormatter={v=>'Date '+String(v)} contentStyle={{fontSize:12,border:'1px solid #dfe6e3'}}/>
              <Bar dataKey="review" name="Pending" fill={COLORS.submitted} radius={[2,2,0,0]} isAnimationActive={motion} animationDuration={500}/>
              <Bar dataKey="approved" name="Approved" fill={COLORS.approved} radius={[2,2,0,0]} isAnimationActive={motion} animationDuration={500}/>
              <Bar dataKey="other" name="Other" fill={COLORS.rejected} radius={[2,2,0,0]} isAnimationActive={motion} animationDuration={500}/>
            </BarChart>
          </ResponsiveContainer></div>:<EmptyState title="No requests in this period"/>}
          <div className="flex flex-wrap justify-center gap-3 pt-1 text-[11px] text-gray-500">{[['Pending',COLORS.submitted],['Approved',COLORS.approved],['Other',COLORS.rejected]].map(([label,color])=><span key={label} className="flex items-center gap-1.5"><span style={{backgroundColor:color}} className="size-2 rounded-full"/>{label}</span>)}</div>
        </Card>
        <Card title={isBranch?'Your branch requests':'Requests per branch'} action={<Link to={isBranch?'/my-branch':'/branches'} className="text-xs font-medium text-brand-700 hover:underline">{isBranch?'Branch details':'Branches'}</Link>}>
          <p className="mb-4 text-xs text-gray-500">Ranked by number of requests</p>
          {summary.ranking.length?<div className="max-h-[222px] space-y-3 overflow-y-auto pr-1">{summary.ranking.map(({id,label,count})=><div key={id}>
            <div className="mb-1 flex items-baseline justify-between gap-2"><span className="truncate text-sm text-gray-700">{label}</span><span className="tabular shrink-0 text-sm font-medium text-brand-600">{count}</span></div>
            <div className="h-[5px] overflow-hidden rounded bg-gray-100"><div key={`${period}-${id}-${count}`} className="kp-progress-fill h-full bg-[#299b80]" style={{width:`${count/Math.max(1,summary.ranking[0].count)*100}%`}}/></div>
          </div>)}</div>:<EmptyState title="No branch activity"/>}
        </Card>
        <Card title="Approval status" action={<Link to="/requests" className="text-xs font-medium text-brand-700 hover:underline">View history</Link>}>
          {rows.length?<><div className="relative h-36" aria-label="Approval status breakdown" role="img"><ResponsiveContainer width="100%" height="100%">
            <PieChart><Pie data={summary.distribution.filter(x=>x.value>0)} dataKey="value" nameKey="name" innerRadius={45} outerRadius={63} stroke="white" strokeWidth={2} isAnimationActive={motion} animationDuration={500}>{summary.distribution.filter(x=>x.value>0).map(x=><Cell key={x.name} fill={x.color}/>)}</Pie><Tooltip contentStyle={{fontSize:12,border:'1px solid #dfe6e3'}}/></PieChart>
          </ResponsiveContainer><div className="pointer-events-none absolute inset-0 grid place-content-center text-center"><span className="tabular text-xl font-medium text-gray-900">{rows.length}</span><span className="text-[10px] text-gray-500">requests</span></div></div>
          <div className="space-y-1.5">{summary.distribution.map(x=><div key={x.name} className="flex items-center justify-between gap-2 text-xs"><span className="flex items-center gap-2 text-gray-600"><span className="size-2 rounded-full" style={{backgroundColor:x.color}}/>{x.name}</span><span className="tabular text-gray-800">{x.value}</span></div>)}</div></>:<EmptyState title="No request status data"/>}
        </Card>
      </div>}
    </section>
  )
}
