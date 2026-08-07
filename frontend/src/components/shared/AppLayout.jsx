import { useState, useEffect, useCallback } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
    LayoutGrid, User, Sparkles, Users, Repeat,
    Star, Bell, Search, CalendarDays,
    Store, Menu, LogOut,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import Avatar from "../ui/Avatar";
import SwapMark from "./SwapMark";
import { notificationsService } from "../../services/apiService";

const NAV = [
    { to: "/dashboard",     label: "Dashboard",     Icon: LayoutGrid   },
    { to: "/profile",       label: "Profile",       Icon: User         },
    { to: "/marketplace",   label: "Marketplace",   Icon: Store        },
    { to: "/skills",        label: "My Skills",     Icon: Sparkles     },
    { to: "/matches",       label: "Matches",       Icon: Users        },
    { to: "/trades",        label: "Trades",        Icon: Repeat       },
    { to: "/meetings",      label: "Meetings",      Icon: CalendarDays },
    { to: "/ratings",       label: "Ratings",       Icon: Star         },
    { to: "/notifications", label: "Notifications", Icon: Bell         },
    { to: "/search",        label: "Search",        Icon: Search       },
];

const UNREAD_POLL_INTERVAL_MS = 60_000;

export default function AppLayout({ children }) {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [profileOpen, setProfileOpen] = useState(false);
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [unreadCount, setUnreadCount] = useState(0);

    function handleLogout() { logout(); navigate("/login"); }

    const refreshUnreadCount = useCallback(async () => {
        try {
            const data = await notificationsService.getUnread();
            setUnreadCount(data.totalElements ?? 0);
        } catch {
            // Silently ignore — a failed badge count should never break the layout.
        }
    }, []);

    useEffect(() => {
        refreshUnreadCount();
        const interval = setInterval(refreshUnreadCount, UNREAD_POLL_INTERVAL_MS);
        return () => clearInterval(interval);
    }, [refreshUnreadCount]);

    function handleBellClick() {
        setUnreadCount(0);
        navigate("/notifications");
    }

    const cappedBadge = unreadCount > 99 ? "99+" : unreadCount > 0 ? String(unreadCount) : null;

    return (
        <div className="flex min-h-screen bg-surface font-body">

            {/* Mobile overlay */}
            {sidebarOpen && (
                <div className="fixed inset-0 z-20 bg-ink/40 backdrop-blur-[1px] lg:hidden" onClick={() => setSidebarOpen(false)} />
            )}

            {/* ── SIDEBAR ──────────────────────────────────────────────────────── */}
            <aside
                className={`fixed inset-y-0 left-0 z-30 flex w-64 flex-col border-r border-border
          bg-white transition-transform duration-200
          ${sidebarOpen ? "translate-x-0" : "-translate-x-full"} lg:translate-x-0`}
            >
                {/* Brand */}
                <div className="flex h-16 items-center gap-2.5 border-b border-border px-5 flex-shrink-0">
                    <SwapMark />
                    <span className="font-display font-bold text-ink text-[15px]">Talent Trade</span>
                </div>

                {/* Navigation */}
                <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-0.5">
                    {NAV.map(({ to, label, Icon }) => (
                        <NavLink
                            key={to}
                            to={to}
                            onClick={() => setSidebarOpen(false)}
                            className={({ isActive }) =>
                                `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium
                 transition-colors group
                 ${isActive ? "bg-primary-50 text-primary-700" : "text-ink/60 hover:bg-primary-50/60 hover:text-ink"}`
                            }
                        >
                            {({ isActive }) => (
                                <>
                                    <Icon
                                        className={`h-[18px] w-[18px] flex-shrink-0 transition-colors
                      ${isActive ? "text-primary-600" : "text-ink/35 group-hover:text-primary-500"}`}
                                        strokeWidth={2}
                                    />
                                    <span className="flex-1">{label}</span>
                                    {to === "/notifications" && cappedBadge && (
                                        <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full
                      bg-ember-500 px-1 text-[10px] font-bold text-white leading-none">
                      {cappedBadge}
                    </span>
                                    )}
                                </>
                            )}
                        </NavLink>
                    ))}
                </nav>

                {/* User footer */}
                <div className="border-t border-border p-4 flex-shrink-0">
                    <div className="flex items-center gap-3">
                        <Avatar name={user?.fullName} size="sm" />
                        <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-medium text-ink">{user?.fullName}</p>
                            <p className="truncate text-xs text-ink/40">{user?.role?.replace("ROLE_", "")}</p>
                        </div>
                    </div>
                </div>
            </aside>

            {/* ── MAIN AREA ────────────────────────────────────────────────────── */}
            <div className="flex flex-1 flex-col lg:pl-64">

                {/* Top navbar */}
                <header className="sticky top-0 z-10 flex h-16 items-center justify-between
          border-b border-border bg-white/90 backdrop-blur px-4 lg:px-6 flex-shrink-0">

                    <button className="rounded-xl p-2 text-ink/60 hover:bg-primary-50 lg:hidden"
                            onClick={() => setSidebarOpen(true)} aria-label="Open menu">
                        <Menu className="h-5 w-5" strokeWidth={2} />
                    </button>

                    {/* Search shortcut */}
                    <div className="relative hidden sm:block w-64">
                        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5">
                            <Search className="h-4 w-4 text-ink/35" strokeWidth={2} />
                        </div>
                        <input
                            type="search" placeholder="Search the marketplace…" readOnly
                            onFocus={() => navigate("/marketplace")}
                            className="w-full cursor-pointer rounded-full border border-border bg-surface
                py-2 pl-9 pr-4 text-sm text-ink placeholder:text-ink/35
                focus:outline-none hover:border-primary-300 transition-colors"
                        />
                    </div>

                    {/* Right actions */}
                    <div className="flex items-center gap-1 ml-auto">
                        <button
                            onClick={handleBellClick}
                            aria-label={`Notifications${unreadCount > 0 ? ` (${unreadCount} unread)` : ""}`}
                            className="relative rounded-full p-2 text-ink/60 hover:bg-primary-50 transition-colors"
                        >
                            <Bell className="h-5 w-5" strokeWidth={2} />
                            {cappedBadge && (
                                <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-[16px] items-center
                  justify-center rounded-full bg-ember-500 px-1 text-[9px] font-bold text-white
                  leading-none ring-2 ring-white">
                  {cappedBadge}
                </span>
                            )}
                        </button>

                        {/* Profile dropdown */}
                        <div className="relative ml-1">
                            <button
                                onClick={() => setProfileOpen((o) => !o)} aria-label="Open profile menu"
                                aria-expanded={profileOpen}
                                className="flex items-center gap-2 rounded-full p-1.5 hover:bg-primary-50 transition-colors"
                            >
                                <Avatar name={user?.fullName} size="sm" />
                            </button>

                            {profileOpen && (
                                <>
                                    <div className="fixed inset-0 z-10" onClick={() => setProfileOpen(false)} />
                                    <div className="absolute right-0 top-full z-20 mt-2 w-56 rounded-2xl
                    border border-border bg-white shadow-modal overflow-hidden animate-fade-up">
                                        <div className="border-b border-border px-4 py-3">
                                            <p className="font-medium text-ink text-sm truncate">{user?.fullName}</p>
                                            <p className="text-xs text-ink/40 truncate mt-0.5">{user?.email}</p>
                                        </div>
                                        <div className="p-1.5 space-y-0.5">
                                            {[
                                                { label: "View Profile", Icon: User, to: "/profile" },
                                                { label: "Marketplace",  Icon: Store, to: "/marketplace" },
                                                { label: "My Meetings",  Icon: CalendarDays, to: "/meetings" },
                                            ].map(({ label, Icon, to }) => (
                                                <button
                                                    key={to}
                                                    onClick={() => { setProfileOpen(false); navigate(to); }}
                                                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2
                            text-left text-sm text-ink/75 hover:bg-primary-50 transition-colors"
                                                >
                                                    <Icon className="h-4 w-4 text-ink/35" strokeWidth={2} />
                                                    {label}
                                                </button>
                                            ))}
                                            <div className="border-t border-border my-1" />
                                            <button
                                                onClick={handleLogout}
                                                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2
                          text-left text-sm text-red-600 hover:bg-red-50 transition-colors"
                                            >
                                                <LogOut className="h-4 w-4" strokeWidth={2} />
                                                Sign out
                                            </button>
                                        </div>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                </header>

                {/* Page content */}
                <main className="flex-1 overflow-y-auto p-4 lg:p-6">
                    <div className="mx-auto max-w-5xl">{children}</div>
                </main>
            </div>
        </div>
    );
}
