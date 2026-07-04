export default function AppLoading() {
  return (
    <div className="grid gap-6" aria-label="Loading workspace" aria-busy="true">
      <div className="h-24 animate-pulse rounded-lg bg-zinc-200" />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="h-28 animate-pulse rounded-lg border border-zinc-200 bg-white" />
        ))}
      </div>
      <div className="h-72 animate-pulse rounded-lg border border-zinc-200 bg-white" />
    </div>
  );
}
