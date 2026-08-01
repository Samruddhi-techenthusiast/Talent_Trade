import { Loader2 } from "lucide-react";

// "primary" and "danger" preserved for drop-in compatibility with every
// existing page. "cta" is new — the warm ember accent reserved for the
// single highest-priority action on a screen (e.g. hero "Get started").
const variants = {
  primary:   "bg-primary-600 text-white shadow-sm hover:bg-primary-700 hover:shadow-card-hover active:bg-primary-800",
  cta:       "bg-ember-500 text-white shadow-ember-glow hover:bg-ember-600 active:bg-ember-700",
  secondary: "bg-white text-ink border border-border hover:border-border-dark hover:bg-primary-50/40",
  danger:    "bg-red-50 text-red-600 border border-red-200 hover:bg-red-100",
  ghost:     "text-ink/70 hover:bg-primary-50 hover:text-primary-700",
};
const sizes = { sm: "px-3 py-1.5 text-xs", md: "px-4 py-2.5 text-sm", lg: "px-6 py-3 text-[15px]" };

export default function Button({
  children,
  variant = "primary",
  size = "md",
  loading = false,
  disabled = false,
  onClick,
  type = "button",
  className = "",
  fullWidth = false,
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center gap-2 rounded-full font-semibold tracking-tight
        transition-all duration-150 ease-out
        focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/40 focus-visible:ring-offset-2
        disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none
        active:scale-[0.98]
        ${variants[variant] || variants.primary} ${sizes[size] || sizes.md}
        ${fullWidth ? "w-full" : ""} ${className}`}
    >
      {loading && <Loader2 className="h-3.5 w-3.5 animate-spin" strokeWidth={2.5} />}
      {children}
    </button>
  );
}
