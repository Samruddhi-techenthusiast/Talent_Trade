const variants = {
  blue:   "bg-blue-50 text-blue-700 border-blue-100",
  green:  "bg-green-50 text-green-700 border-green-100",
  amber:  "bg-amber-50 text-amber-700 border-amber-100",
  red:    "bg-red-50 text-red-600 border-red-100",
  gray:   "bg-gray-100 text-gray-600 border-gray-200",
  purple: "bg-purple-50 text-purple-700 border-purple-100",
};
export default function Badge({ children, variant="gray", className="" }) {
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${variants[variant]||variants.gray} ${className}`}>
      {children}
    </span>
  );
}
