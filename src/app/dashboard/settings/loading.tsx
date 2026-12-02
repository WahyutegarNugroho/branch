export default function SettingsLoading() {
  return (
    <div className="space-y-6 pb-12" aria-busy="true" aria-label="Loading account settings">
      <div className="space-y-2">
        <div className="h-7 w-32 rounded-lg bg-zinc-800 motion-safe:animate-pulse" />
        <div className="h-4 w-80 max-w-full rounded-lg bg-zinc-900 motion-safe:animate-pulse" />
      </div>

      <div className="max-w-4xl space-y-6">
        {[0, 1, 2].map((idx) => (
          <div
            key={idx}
            className="rounded-xl border border-zinc-800 bg-zinc-900 p-6 space-y-5 motion-safe:animate-pulse"
          >
            <div className="space-y-2">
              <div className="h-5 w-48 rounded bg-zinc-800" />
              <div className="h-4 w-72 max-w-full rounded bg-zinc-950" />
            </div>
            <div className="space-y-3">
              <div className="h-11 w-full rounded-xl bg-zinc-950 border border-zinc-800" />
              <div className="h-11 w-full rounded-xl bg-zinc-950 border border-zinc-800" />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
