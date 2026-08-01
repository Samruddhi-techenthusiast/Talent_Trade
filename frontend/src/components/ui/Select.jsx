export default function Select({ label, error, className = "", children, ...props }) {
  return (
    <div className={className}>
      {label && <label className="mb-1.5 block text-sm font-medium text-ink/80">{label}</label>}
      <select
        {...props}
        className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-ink
          focus:outline-none focus:ring-2 focus:ring-primary-500/25 focus:border-primary-500
          ${error ? "border-red-400" : "border-border"}`}
      >
        {children}
      </select>
      {error && <p className="mt-1.5 text-xs text-red-500">{error}</p>}
    </div>
  );
}
