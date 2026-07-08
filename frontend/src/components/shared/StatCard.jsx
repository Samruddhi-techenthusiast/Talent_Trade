import Card from "../ui/Card";
const colorMap = {
  blue:   { bg:"bg-blue-50",   text:"text-blue-600"   },
  green:  { bg:"bg-green-50",  text:"text-green-600"  },
  purple: { bg:"bg-purple-50", text:"text-purple-600" },
  amber:  { bg:"bg-amber-50",  text:"text-amber-600"  },
};
export default function StatCard({ label, value, icon, color="blue" }) {
  const c = colorMap[color] || colorMap.blue;
  return (
    <Card hover>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">{label}</p>
          <p className="mt-1.5 text-2xl font-bold text-slate-900">{value ?? "—"}</p>
        </div>
        {icon && <div className={`rounded-xl p-2.5 ${c.bg}`}><span className={`text-xl ${c.text}`}>{icon}</span></div>}
      </div>
    </Card>
  );
}
