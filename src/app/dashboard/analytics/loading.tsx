export default function AnalyticsLoading() {
  return (
    <div className="space-y-6 pb-12" aria-busy="true" aria-label="Loading analytics dashboard">
      <div className="space-y-2">
        <div className="h-7 w-36 rounded-lg bg-zinc-800 motion-safe:animate-pulse" />
        <div className="h-4 w-80 max-w-full rounded-lg bg-zinc-900 motion-safe:animate-pulse" />
      </div>

      {/* Filter toolbar skeleton */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border border-zinc-800 bg-zinc-950 p-4 motion-safe:animate-pulse">
        <div className="flex items-center gap-3">
          <div className="h-11 w-44 rounded-xl bg-zinc-900 border border-zinc-800" />
        </div>
        <div className="h-11 w-32 rounded-xl bg-zinc-900 border border-zinc-800" />
      </div>

      {/* Overview split skeleton */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-4 space-y-4">
          {[0, 1, 2].map((idx) => (
            <div key={idx} className="h-24 rounded-xl border border-zinc-800 bg-zinc-950 p-5 motion-safe:animate-pulse" />
          ))}
        </div>
        <div className="lg:col-span-8 h-80 rounded-xl border border-zinc-800 bg-zinc-950 p-6 motion-safe:animate-pulse" />
      </div>

      {/* Breakdown panels skeleton */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {[0, 1].map((idx) => (
          <div key={idx} className="h-64 rounded-xl border border-zinc-800 bg-zinc-950 p-6 motion-safe:animate-pulse" />
        ))}
      </div>
    </div>
  )
}
