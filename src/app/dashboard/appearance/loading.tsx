export default function AppearanceLoading() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading appearance settings">
      <div className="space-y-2">
        <div className="h-7 w-40 rounded-lg bg-zinc-800 motion-safe:animate-pulse" />
        <div className="h-4 w-72 rounded-lg bg-zinc-900 motion-safe:animate-pulse" />
      </div>

      {[0, 1, 2].map((cardIdx) => (
        <div
          key={cardIdx}
          className="rounded-xl border border-zinc-800 bg-zinc-950 p-6 space-y-5 motion-safe:animate-pulse"
        >
          <div className="space-y-2">
            <div className="h-6 w-36 rounded bg-zinc-800" />
            <div className="h-4 w-64 rounded bg-zinc-900" />
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[0, 1, 2, 3].map((itemIdx) => (
              <div key={itemIdx} className="h-24 rounded-xl bg-zinc-900 border border-zinc-800" />
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}
