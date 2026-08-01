export default function Input({ label, error, hint, className = "", ...props }) {
  return (
    <div className={className}>
      {label && <label className="mb-1.5 block text-sm font-medium text-ink/80">{label}</label>}
      <input
        {...props}
        className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-ink
          placeholder:text-ink/35 transition-colors
          focus:outline-none focus:ring-2 focus:ring-primary-500/25 focus:border-primary-500
          ${error ? "border-red-400" : "border-border"}`}
      />
      {error && <p className="mt-1.5 text-xs text-red-500">{error}</p>}
      {hint && !error && <p className="mt-1.5 text-xs text-ink/40">{hint}</p>}
    </div>
  );
}
