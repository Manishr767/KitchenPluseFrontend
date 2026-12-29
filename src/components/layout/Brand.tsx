export function Brand({ inverse = false }: { inverse?: boolean }) {
  return (
    <div className="flex shrink-0 items-center gap-2.5">
      <div className="grid size-10 shrink-0 place-items-center rounded-[10px] bg-[#f47b40] text-[#211c19]">
        <svg width="25" height="25" viewBox="0 0 28 28" fill="none" aria-hidden="true">
          <path d="M4 19h20M6 17a8 8 0 0 1 16 0M14 6.5v2.4M4 22h20" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
          <path d="m7 13 3 1.6 2-4 3 5.5 2-2.5h4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </div>
      <div>
        <p className={`text-[21px] leading-none font-semibold tracking-[-.075em] ${inverse ? 'text-white' : 'text-gray-900'}`}>Kitchen<span className={inverse ? 'text-[#f47b40]' : 'text-brand-600'}>Pulse</span></p>
        <p className={`mt-1.5 text-[9px] leading-none font-semibold tracking-[.125em] uppercase ${inverse ? 'text-[#c5b9ac]' : 'text-gray-500'}`}>Supply &amp; operations</p>
      </div>
    </div>
  )
}
