import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import Avatar from "../ui/Avatar";

const NAV = [
  { to:"/dashboard",     label:"Dashboard",     icon:"▦" },
  { to:"/profile",       label:"Profile",        icon:"◎" },
  { to:"/skills",        label:"Skills",          icon:"⚡" },
  { to:"/matches",       label:"Matches",         icon:"✦" },
  { to:"/trades",        label:"Trades",          icon:"⇄" },
  { to:"/ratings",       label:"Ratings",         icon:"★" },
  { to:"/notifications", label:"Notifications",   icon:"🔔" },
  { to:"/search",        label:"Search",          icon:"🔍" },
];

export default function AppLayout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [profileOpen, setProfileOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  function handleLogout() { logout(); navigate("/login"); }

  return (
    <div className="flex min-h-screen bg-surface font-body">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-20 bg-slate-900/40 lg:hidden" onClick={()=>setSidebarOpen(false)} />
      )}

      {/* SIDEBAR */}
      <aside className={`fixed inset-y-0 left-0 z-30 flex w-60 flex-col border-r border-border bg-white transition-transform duration-200 ${sidebarOpen?"translate-x-0":"-translate-x-full"} lg:translate-x-0`}>
        <div className="flex h-16 items-center gap-2.5 border-b border-border px-5 flex-shrink-0">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 text-white text-sm font-bold select-none">TT</div>
          <span className="font-semibold text-slate-900 text-[15px]">Talent Trade</span>
        </div>
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-0.5">
          {NAV.map(({ to, label, icon }) => (
            <NavLink key={to} to={to} onClick={()=>setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors
                 ${isActive ? "bg-brand-50 text-brand-700" : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"}`
              }>
              <span className="w-5 text-center text-base leading-none">{icon}</span>
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="border-t border-border p-4 flex-shrink-0">
          <div className="flex items-center gap-3">
            <Avatar name={user?.fullName} size="sm" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-slate-900">{user?.fullName}</p>
              <p className="truncate text-xs text-slate-400">{user?.role?.replace("ROLE_","")}</p>
            </div>
          </div>
        </div>
      </aside>

      {/* MAIN */}
      <div className="flex flex-1 flex-col lg:pl-60">
        {/* TOPNAV */}
        <header className="sticky top-0 z-10 flex h-16 items-center justify-between border-b border-border bg-white px-4 lg:px-6 flex-shrink-0">
          <button className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 lg:hidden" onClick={()=>setSidebarOpen(true)}>
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>

          <div className="relative hidden sm:block w-64">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
              <svg className="h-4 w-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <input type="search" placeholder="Search skills, people…" readOnly onFocus={()=>navigate("/search")}
              className="w-full cursor-pointer rounded-lg border border-border bg-slate-50 py-2 pl-9 pr-4 text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none" />
          </div>

          <div className="flex items-center gap-2 ml-auto">
            <button onClick={()=>navigate("/notifications")} className="relative rounded-lg p-2 text-slate-500 hover:bg-slate-100">
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
              </svg>
            </button>

            <div className="relative">
              <button onClick={()=>setProfileOpen(o=>!o)} className="flex items-center gap-2 rounded-lg p-1.5 hover:bg-slate-100">
                <Avatar name={user?.fullName} size="sm" />
              </button>
              {profileOpen && (
                <>
                  <div className="fixed inset-0 z-10" onClick={()=>setProfileOpen(false)} />
                  <div className="absolute right-0 top-full z-20 mt-2 w-52 rounded-xl border border-border bg-white shadow-lg">
                    <div className="border-b border-border px-4 py-3">
                      <p className="font-medium text-slate-900 text-sm truncate">{user?.fullName}</p>
                      <p className="text-xs text-slate-400 truncate">{user?.email}</p>
                    </div>
                    <div className="p-1.5 space-y-0.5">
                      <button onClick={()=>{ setProfileOpen(false); navigate("/profile"); }}
                        className="w-full rounded-lg px-3 py-2 text-left text-sm text-slate-700 hover:bg-slate-50">View Profile</button>
                      <button onClick={handleLogout}
                        className="w-full rounded-lg px-3 py-2 text-left text-sm text-red-600 hover:bg-red-50">Sign out</button>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </header>

        {/* PAGE CONTENT */}
        <main className="flex-1 overflow-y-auto p-4 lg:p-6">
          <div className="mx-auto max-w-4xl">{children}</div>
        </main>
      </div>
    </div>
  );
}
