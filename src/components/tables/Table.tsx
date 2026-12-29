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
    <th scope="col" className={`border-b border-gray-200 bg-gray-50 px-4 py-3 text-[11px] font-semibold tracking-[.055em] text-gray-600 uppercase ${className}`}>
      {children}
    </th>
  )
}

export function Td({ children, className = '' }: { children?: ReactNode; className?: string }) {
  return <td className={`border-b border-gray-100 px-4 py-3.5 align-middle text-gray-700 ${className}`}>{children}</td>
}
