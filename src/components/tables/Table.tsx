import type { ReactNode } from 'react'

export function Table({ children }: { children: ReactNode }) {
  return (
    <div className="overflow-x-auto">
      <table className="kp-table w-full min-w-[640px] border-collapse text-left text-sm">{children}</table>
    </div>
  )
}

export function Th({ children, className = '' }: { children?: ReactNode; className?: string }) {
  return (
    <th scope="col" className={`border-b border-[#403a35] bg-[#211c19] px-4 py-3 text-[11px] font-semibold tracking-[.055em] text-[#f9f3ea] uppercase ${className}`}>
      {children}
    </th>
  )
}

export function Td({ children, className = '' }: { children?: ReactNode; className?: string }) {
  return <td className={`border-b border-gray-100 px-4 py-3.5 align-middle text-gray-700 ${className}`}>{children}</td>
}
