import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
    FiGrid,
    FiUsers,
    FiZap,
    FiRefreshCw,
    FiBarChart2,
    FiActivity,
    FiBell,
    FiSettings,
    FiLogOut,
    FiMenu,
    FiX,
    FiShield,
} from "react-icons/fi";
import { useAuth } from "../../context/AuthContext";
import Avatar from "../ui/Avatar";

const ADMIN_NAV = [
    { to: "/admin",          label: "Dashboard",   Icon: FiGrid,      end: true },
    { to: "/admin/users",    label: "Users",       Icon: FiUsers             },
    { to: "/admin/skills",   label: "Skills",      Icon: FiZap               },
    { to: "/admin/trades",   label: "Trades",      Icon: FiRefreshCw         },
    { to: "/admin/reviews",  label: "Reports",     Icon: FiBarChart2         },
    { to: "/admin/reviews",  label: "Reviews",     Icon: FiActivity          },
];

export default function AdminLayout({ children }) {
    const { user, logout } = useAuth();
    const navigate          = useNavigate();
    const [sidebarOpen, setSidebarOpen] = useState(false);

    function handleLogout() {
        logout();
        navigate("/login");
    }

    return (
        <div className="flex min-h-screen bg-admin-surface font-body">

            {/* Mobile overlay */}
            {sidebarOpen && (
                <div
                    className="fixed inset-0 z-20 bg-black/60 lg:hidden"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            {/* ── ADMIN SIDEBAR ─────────────────────────────────────────────────── */}
            <aside
                className={`fixed inset-y-0 left-0 z-30 flex w-64 flex-col
          bg-admin-sidebar transition-transform duration-200
          ${sidebarOpen ? "translate-x-0" : "-translate-x-full"} lg:translate-x-0`}
            >
                {/* Brand */}
                <div className="flex h-16 items-center gap-3 border-b border-white/10 px-5 flex-shrink-0">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent-500">
                        <FiShield className="h-4 w-4 text-white" />
                    </div>
                    <div>
                        <p className="text-sm font-bold text-white tracking-tight">Talent Trade</p>
                        <p className="text-[10px] text-accent-300 font-medium uppercase tracking-widest">
                            Admin Console
                        </p>
                    </div>
                    <button
                        className="ml-auto rounded-lg p-1 text-white/40 hover:text-white lg:hidden"
                        onClick={() => setSidebarOpen(false)}
                    >
                        <FiX className="h-4 w-4" />
                    </button>
                </div>

                {/* Nav */}
                <nav className="flex-1 overflow-y-auto px-3 py-5 space-y-0.5">
                    <p className="px-3 mb-3 text-[10px] font-semibold uppercase tracking-widest text-white/30">
                        Management
                    </p>

                    {ADMIN_NAV.map(({ to, label, Icon, end }) => (
                        <NavLink
                            key={label}
                            to={to}
                            end={end}
                            onClick={() => setSidebarOpen(false)}
                            className={({ isActive }) =>
                                `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium
                 transition-colors group
                 ${isActive
                                    ? "bg-accent-600 text-white"
                                    : "text-admin-sidebar-text hover:bg-white/10 hover:text-white"
                                }`
                            }
                        >
                            {({ isActive }) => (
                                <>
                                    <Icon
                                        className={`h-4 w-4 flex-shrink-0
                      ${isActive ? "text-white" : "text-white/50 group-hover:text-white"}`}
                                    />
                                    {label}
                                </>
                            )}
                        </NavLink>
                    ))}

                    <div className="pt-4 mt-4 border-t border-white/10">
                        <p className="px-3 mb-3 text-[10px] font-semibold uppercase tracking-widest text-white/30">
                            System
                        </p>
                        <button
                            onClick={() => {/* settings placeholder */}}
                            className="w-full flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm
                font-medium text-admin-sidebar-text hover:bg-white/10 hover:text-white
                transition-colors group"
                        >
                            <FiSettings className="h-4 w-4 text-white/50 group-hover:text-white" />
                            Settings
                        </button>
                    </div>
                </nav>

                {/* Admin user footer */}
                <div className="border-t border-white/10 p-4 flex-shrink-0">
                    <div className="flex items-center gap-3">
                        <Avatar name={user?.fullName} size="sm" className="ring-2 ring-accent-500" />
                        <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-medium text-white">{user?.fullName}</p>
                            <p className="text-[10px] text-accent-300 font-medium uppercase tracking-wide">
                                Administrator
                            </p>
                        </div>
                        <button
                            onClick={handleLogout}
                            title="Sign out"
                            className="flex-shrink-0 rounded-lg p-1.5 text-white/40 hover:text-red-400
                hover:bg-red-500/10 transition-colors"
                            aria-label="Sign out"
                        >
                            <FiLogOut className="h-4 w-4" />
                        </button>
                    </div>
                </div>
            </aside>

            {/* ── MAIN AREA ─────────────────────────────────────────────────────── */}
            <div className="flex flex-1 flex-col lg:pl-64">

                {/* Admin topbar */}
                <header className="sticky top-0 z-10 flex h-16 items-center justify-between
          border-b border-border bg-white px-4 lg:px-6 flex-shrink-0 shadow-card">

                    {/* Mobile menu trigger */}
                    <button
                        className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 lg:hidden"
                        onClick={() => setSidebarOpen(true)}
                        aria-label="Open admin menu"
                    >
                        <FiMenu className="h-5 w-5" />
                    </button>

                    {/* Page context breadcrumb */}
                    <div className="hidden lg:flex items-center gap-2">
                        <FiShield className="h-4 w-4 text-accent-600" />
                        <span className="text-sm font-semibold text-accent-700">Admin Console</span>
                    </div>

                    {/* Right section */}
                    <div className="flex items-center gap-3 ml-auto">
                        <div className="flex items-center gap-2 rounded-xl bg-accent-50 border
              border-accent-200 px-3 py-1.5">
                            <FiShield className="h-3.5 w-3.5 text-accent-600" />
                            <span className="text-xs font-semibold text-accent-700">
                {user?.fullName}
              </span>
                        </div>
                        <button
                            onClick={handleLogout}
                            className="flex items-center gap-1.5 rounded-lg border border-border
                px-3 py-1.5 text-sm text-slate-600 hover:bg-red-50 hover:text-red-600
                hover:border-red-200 transition-colors"
                        >
                            <FiLogOut className="h-3.5 w-3.5" />
                            Sign out
                        </button>
                    </div>
                </header>

                {/* Page content */}
                <main className="flex-1 overflow-y-auto p-4 lg:p-6">
                    <div className="mx-auto max-w-6xl animate-fade-in">
                        {children}
                    </div>
                </main>
            </div>
        </div>
    );
}
