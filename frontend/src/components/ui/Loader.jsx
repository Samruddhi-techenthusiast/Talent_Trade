export function Spinner({ className="" }) {
  return <div className={`h-5 w-5 animate-spin rounded-full border-2 border-brand-200 border-t-brand-600 ${className}`} />;
}
export function PageLoader() {
  return <div className="flex h-64 items-center justify-center"><Spinner className="h-8 w-8" /></div>;
}
export function Skeleton({ className="" }) {
  return <div className={`animate-pulse rounded-lg bg-slate-100 ${className}`} />;
}
