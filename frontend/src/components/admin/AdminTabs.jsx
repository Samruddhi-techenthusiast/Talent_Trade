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
                        ? "border-primary-600 text-primary-700"
                        : "border-transparent text-ink/50 hover:text-ink/75 hover:border-border"}`
                }
            >
              {tab.label}
            </NavLink>
        ))}
      </div>
  );
}
