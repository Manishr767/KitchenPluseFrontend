import type { ReactNode } from 'react'

export function Card({
  title,
  description,
  action,
  children,
  className = '',
  padded = true,
}: {
  title?: string
  description?: string
  action?: ReactNode
  children: ReactNode
  className?: string
  padded?: boolean
}) {
  return (
    <section className={`kp-surface min-w-0 rounded-md border border-gray-200 bg-white ${className}`}>
      {(title || action) && (
        <header className="flex items-start justify-between gap-4 border-b border-gray-200 px-3.5 py-3">
          <div>
            {title && <h2 className="text-[15px] font-semibold tracking-tight text-gray-900">{title}</h2>}
            {description && <p className="mt-0.5 text-sm text-gray-500">{description}</p>}
          </div>
          {action}
        </header>
      )}
      <div className={padded ? 'p-4' : ''}>{children}</div>
    </section>
  )
}
