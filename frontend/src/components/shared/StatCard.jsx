import Card from "../ui/Card";

/**
 * StatCard — displays a metric with a label, value, optional trend, and icon.
 *
 * Props:
 *   label   {string}       - metric name
 *   value   {number|string}- metric value
 *   icon    {ReactElement} - lucide-react element, e.g. <Sparkles />
 *   color   {string}       - "blue" | "green" | "purple" | "amber"
 *   trend   {string}       - optional trend text, e.g. "+2 this week"
 *   onClick {function}     - optional — makes the card clickable
 */

const colorMap = {
  blue:   { bg: "bg-primary-50", text: "text-primary-600", ring: "ring-primary-100" },
  green:  { bg: "bg-teal-50",    text: "text-teal-600",    ring: "ring-teal-100"    },
  purple: { bg: "bg-primary-100",text: "text-primary-700", ring: "ring-primary-200" },
  amber:  { bg: "bg-ember-50",   text: "text-ember-600",   ring: "ring-ember-100"   },
};

export default function StatCard({ label, value, icon, color = "blue", trend, onClick }) {
  const c = colorMap[color] || colorMap.blue;

  return (
    <Card hover className={onClick ? "cursor-pointer" : ""} onClick={onClick}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-medium text-ink/55 truncate">{label}</p>
          <p className="mt-1.5 font-display text-2xl font-bold text-ink tabular-nums">
            {value ?? "—"}
          </p>
          {trend && <p className="mt-1 text-xs text-ink/40">{trend}</p>}
        </div>

        {icon && (
          <div className={`flex-shrink-0 rounded-2xl p-2.5 ${c.bg} ring-1 ${c.ring}`}>
            <span className={`block ${c.text}`} style={{ fontSize: "1.125rem", lineHeight: 1 }}>
              {icon}
            </span>
          </div>
        )}
      </div>
    </Card>
  );
}
