export default function Input({ label, error, hint, className="", ...props }) {
  return (
    <div className={className}>
      {label && <label className="mb-1.5 block text-sm font-medium text-slate-700">{label}</label>}
      <input {...props}
        className={`w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-slate-900
          placeholder:text-slate-400 transition-colors
          focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500
          ${error ? "border-red-400" : "border-border"}`} />
      {error && <p className="mt-1.5 text-xs text-red-500">{error}</p>}
      {hint && !error && <p className="mt-1.5 text-xs text-slate-400">{hint}</p>}
    </div>
  );
}
