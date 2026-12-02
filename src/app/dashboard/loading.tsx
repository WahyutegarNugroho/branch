export default function DashboardLoading() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading dashboard">
      <div className="space-y-2">
        <div className="h-7 w-48 rounded-lg bg-zinc-800 motion-safe:animate-pulse" />
        <div className="h-4 w-72 rounded-lg bg-zinc-900 motion-safe:animate-pulse" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="h-11 rounded-xl bg-zinc-800 motion-safe:animate-pulse" />
        <div className="h-11 rounded-xl bg-zinc-900 border border-zinc-800 motion-safe:animate-pulse" />
        <div className="h-11 rounded-xl bg-zinc-900 border border-zinc-800 motion-safe:animate-pulse" />
      </div>

      <div className="space-y-4 mt-6">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="h-20 rounded-2xl bg-zinc-900 border border-zinc-800 p-4 flex items-center justify-between motion-safe:animate-pulse"
          >
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-zinc-800" />
              <div className="space-y-2">
                <div className="h-4 w-36 rounded bg-zinc-800" />
                <div className="h-3 w-48 rounded bg-zinc-950" />
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-9 h-5 rounded-full bg-zinc-800" />
              <div className="w-11 h-11 rounded-xl bg-zinc-800" />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
