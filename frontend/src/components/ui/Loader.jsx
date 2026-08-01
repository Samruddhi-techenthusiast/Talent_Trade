// ── Spinner ───────────────────────────────────────────────────────────────────
export function Spinner({ className = "" }) {
  return (
    <div
      className={`animate-spin rounded-full border-2 border-primary-200 border-t-primary-600
        h-5 w-5 ${className}`}
    />
  );
}

// ── Full-page centred loader ───────────────────────────────────────────────────
export function PageLoader() {
  return (
    <div className="flex h-64 items-center justify-center">
      <Spinner className="h-8 w-8" />
    </div>
  );
}

/**
 * Skeleton shimmer block — drop-in placeholder while content loads.
 * Use className to control width, height, and shape:
 *
 *   <Skeleton className="h-4 w-32" />                  ← text line
 *   <Skeleton className="h-10 w-10 rounded-full" />    ← avatar
 *   <Skeleton className="h-28 w-full rounded-none" />  ← image area
 */
export function Skeleton({ className = "" }) {
  return (
    <div
      className={`animate-pulse rounded-lg bg-gradient-to-r from-primary-50 via-primary-100/70 to-primary-50 bg-[length:200%_100%] animate-shimmer ${className}`}
      aria-hidden="true"
    />
  );
}
