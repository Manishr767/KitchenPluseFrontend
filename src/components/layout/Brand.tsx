import { Link } from 'react-router-dom'

export function Brand({ inverse = false, dashboard = false, onNavigate }: { inverse?: boolean; dashboard?: boolean; onNavigate?: () => void }) {
  const content = (
    <>
      <div className="grid size-8 shrink-0 place-items-center rounded-md bg-brand-600 text-white">
        <svg width="22" height="22" viewBox="0 0 28 28" fill="none" aria-hidden="true">
          <path d="M4 19h20M6 17a8 8 0 0 1 16 0M14 6.5v2.4M4 22h20" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
          <path d="m7 13 3 1.6 2-4 3 5.5 2-2.5h4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </div>
      <span className={`text-[18px] leading-none font-semibold tracking-[-.04em] ${inverse?'text-white':'text-gray-900'}`}>KitchenPulse</span>
    </>
  )
  const className = 'flex shrink-0 items-center gap-2.5 rounded-md'
  return dashboard ? (
    <Link to="/dashboard" onClick={onNavigate} aria-label="KitchenPulse dashboard" className={className}>{content}</Link>
  ) : <div className={className}>{content}</div>
}
