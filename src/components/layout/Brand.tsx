import { ChefHat } from 'lucide-react'

export function Brand({ inverse = false }: { inverse?: boolean }) {
  return (
    <div className="flex shrink-0 items-center gap-3">
      <div className={`grid size-10 shrink-0 place-items-center rounded-[12px] ${inverse ? 'bg-[#f0bd76] text-[#172d25]' : 'bg-[#226d50] text-white'}`}>
        <ChefHat className="size-5" strokeWidth={2} aria-hidden="true" />
      </div>
      <div>
        <p className={`text-[19px] leading-none font-semibold tracking-[-.055em] ${inverse ? 'text-white' : 'text-gray-900'}`}>Kitchen<span className={inverse ? 'text-[#f0bd76]' : 'text-brand-600'}>Pulse</span></p>
        <p className={`mt-1.5 text-[9px] leading-none font-medium tracking-[.16em] uppercase ${inverse ? 'text-[#b8cbbd]' : 'text-gray-500'}`}>Restaurant operations</p>
      </div>
    </div>
  )
}
