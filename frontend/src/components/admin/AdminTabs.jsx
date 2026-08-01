import { NavLink } from "react-router-dom";

const TABS = [
  { to: "/admin",         label: "Overview", end: true },
  { to: "/admin/users",   label: "Users" },
  { to: "/admin/skills",  label: "Skills" },
  { to: "/admin/reviews", label: "Reviews" },
  { to: "/admin/trades",  label: "Trades" },
];

export default function AdminTabs() {
  return (
      <div className="mb-6 flex flex-wrap gap-1 border-b border-border">
        {TABS.map((tab) => (
            <NavLink
                key={tab.to}
                to={tab.to}
                end={tab.end}
                className={({ isActive }) =>
                    `px-3.5 py-2.5 text-sm font-medium border-b-2 -mb-px transition-colors
             ${isActive
                        ? "border-brand-600 text-brand-700"
                        : "border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-200"}`
                }
            >
              {tab.label}
            </NavLink>
        ))}
      </div>
  );
}
