import type { ReactNode } from 'react'

interface Props {
  icon: string
  title: string
  children?: ReactNode
  tone?: 'neutral' | 'error'
  testId?: string
}

export function StatusMessage({ icon, title, children, tone = 'neutral', testId }: Props) {
  const isError = tone === 'error'
  return (
    <div
      role={isError ? 'alert' : 'status'}
      data-testid={testId}
      className={`rounded-2xl p-8 text-center ${isError ? 'bg-red-50 text-red-900 ring-1 ring-red-200' : 'bg-white text-stone-700 ring-1 ring-stone-200'}`}
    >
      <p className="text-5xl" aria-hidden="true">{icon}</p>
      <p className="mt-3 text-lg font-semibold">{title}</p>
      {children && <div className="mt-2 text-sm">{children}</div>}
    </div>
  )
}

export function LoadingMessage({ text }: { text: string }) {
  return (
    <div role="status" className="flex items-center justify-center gap-3 rounded-2xl bg-white p-8 text-stone-600 ring-1 ring-stone-200">
      <span className="h-6 w-6 animate-spin rounded-full border-4 border-orange-200 border-t-orange-500" aria-hidden="true" />
      <span>{text}</span>
    </div>
  )
}
