const variants = {
  primary:   "bg-brand-600 text-white hover:bg-brand-700",
  secondary: "bg-white text-slate-700 border border-border hover:bg-slate-50",
  danger:    "bg-red-50 text-red-600 border border-red-200 hover:bg-red-100",
  ghost:     "text-slate-600 hover:bg-slate-100",
};
const sizes = { sm:"px-3 py-1.5 text-xs", md:"px-4 py-2 text-sm", lg:"px-5 py-2.5 text-sm" };
export default function Button({ children, variant="primary", size="md", loading=false, disabled=false, onClick, type="button", className="", fullWidth=false }) {
  return (
    <button type={type} onClick={onClick} disabled={disabled||loading}
      className={`inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-all duration-150
        focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50
        ${variants[variant]||variants.primary} ${sizes[size]||sizes.md}
        ${fullWidth?"w-full":""} ${className}`}>
      {loading && <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-t-transparent" />}
      {children}
    </button>
  );
}
