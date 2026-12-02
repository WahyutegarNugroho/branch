import type { ReactNode } from 'react'

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main className="min-h-dvh flex items-center justify-center bg-zinc-950 text-zinc-100 py-8 px-4">
      <div className="w-full max-w-md">{children}</div>
    </main>
  )
}
