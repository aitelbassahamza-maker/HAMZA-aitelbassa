/** Quiet placeholder while a page is being prepared. */
export function Loading() {
  return (
    <div aria-busy="true" className="animate-pulse space-y-4 motion-reduce:animate-none">
      <div className="h-9 w-64 max-w-full rounded-xl bg-sand" />
      <div className="h-5 w-96 max-w-full rounded-lg bg-sand" />
      <div className="grid gap-4 pt-4 md:grid-cols-2"><div className="h-40 rounded-card bg-sand" /><div className="h-40 rounded-card bg-sand" /></div>
    </div>
  );
}
