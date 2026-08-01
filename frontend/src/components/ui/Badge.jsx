// Variant keys are kept identical to the previous design system so every
// existing call site (Badge variant="green" / "blue" / etc.) keeps working
// unchanged — only the underlying colors were retuned to the new palette.
const variants = {
  blue:   "bg-primary-50 text-primary-700 border-primary-100",
  green:  "bg-teal-50 text-teal-700 border-teal-100",
  amber:  "bg-ember-50 text-ember-700 border-ember-100",
  red:    "bg-red-50 text-red-600 border-red-100",
  gray:   "bg-slate-100 text-slate-600 border-slate-200",
  purple: "bg-primary-100 text-primary-800 border-primary-200",
};

export default function Badge({ children, variant = "gray", className = "" }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold tracking-tight ${
        variants[variant] || variants.gray
      } ${className}`}
    >
      {children}
    </span>
  );
}
