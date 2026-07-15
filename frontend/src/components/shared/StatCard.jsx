import Card from "../ui/Card";

/**
 * StatCard — displays a metric with a label, value, optional trend, and icon.
 *
 * Props:
 *   label   {string}       - metric name
 *   value   {number|string}- metric value
 *   icon    {ReactElement} - react-icons element, e.g. <FiZap />
 *   color   {string}       - "blue" | "green" | "purple" | "amber"
 *   trend   {string}       - optional trend text, e.g. "+2 this week"
 *   onClick {function}     - optional — makes the card clickable
 */

const colorMap = {
  blue:   { bg: "bg-blue-50",   text: "text-blue-600",   ring: "ring-blue-100"   },
  green:  { bg: "bg-green-50",  text: "text-green-600",  ring: "ring-green-100"  },
  purple: { bg: "bg-purple-50", text: "text-purple-600", ring: "ring-purple-100" },
  amber:  { bg: "bg-amber-50",  text: "text-amber-600",  ring: "ring-amber-100"  },
};

export default function StatCard({ label, value, icon, color = "blue", trend, onClick }) {
  const c = colorMap[color] || colorMap.blue;

  return (
      <Card
          hover
          className={onClick ? "cursor-pointer" : ""}
          onClick={onClick}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-sm font-medium text-slate-500 truncate">{label}</p>
            <p className="mt-1.5 text-2xl font-bold text-slate-900 tabular-nums">
              {value ?? "—"}
            </p>
            {trend && (
                <p className="mt-1 text-xs text-slate-400">{trend}</p>
            )}
          </div>

          {icon && (
              <div className={`flex-shrink-0 rounded-xl p-2.5 ${c.bg} ring-1 ${c.ring}`}>
            <span className={`block ${c.text}`} style={{ fontSize: "1.125rem", lineHeight: 1 }}>
              {icon}
            </span>
              </div>
          )}
        </div>
      </Card>
  );
}
