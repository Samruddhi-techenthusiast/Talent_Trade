import { useState, useEffect, useCallback } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  FiGrid, FiUser, FiZap, FiUsers, FiRefreshCw,
  FiStar, FiBell, FiSearch, FiCalendar,
  FiShoppingBag, FiMenu, FiLogOut,
} from "react-icons/fi";
import { useAuth } from "../../context/AuthContext";
import Avatar from "../ui/Avatar";
import { notificationsService } from "../../services/apiService";

const NAV = [
  { to: "/dashboard",    label: "Dashboard",    Icon: FiGrid        },
  { to: "/profile",      label: "Profile",       Icon: FiUser        },
  { to: "/marketplace",  label: "Marketplace",   Icon: FiShoppingBag },
  { to: "/skills",       label: "My Skills",     Icon: FiZap         },
  { to: "/matches",      label: "Matches",        Icon: FiUsers       },
  { to: "/trades",       label: "Trades",         Icon: FiRefreshCw   },
  { to: "/meetings",     label: "Meetings",       Icon: FiCalendar    },
  { to: "/ratings",      label: "Ratings",        Icon: FiStar        },
  { to: "/notifications",label: "Notifications",  Icon: FiBell        },
  { to: "/search",       label: "Search",         Icon: FiSearch      },
];

// How often to refresh the unread count (60 seconds).
// This is a simple polling approach — no WebSocket required.
// When a WebSocket is added later, this polling can be removed and
// replaced with a STOMP subscription to /user/queue/notifications.
const UNREAD_POLL_INTERVAL_MS = 60_000;

export default function AppLayout({ children }) {
  const { user, logout }   = useAuth();
  const navigate           = useNavigate();
  const [profileOpen, setProfileOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  function handleLogout() { logout(); navigate("/login"); }

  // ── Unread count polling ────────────────────────────────────────────────────

  const refreshUnreadCount = useCallback(async () => {
    try {
      // GET /api/notifications/unread?page=0&size=1 is the cheapest call:
      // we only need totalElements, not the content.
      const data = await notificationsService.getUnread();
      // totalElements comes from NotificationPageResponse
      setUnreadCount(data.totalElements ?? 0);
    } catch {
      // Silently ignore — a failed badge count should never break the layout.
      // The user can still navigate to /notifications manually.
    }
  }, []);

  useEffect(() => {
    // Fetch immediately on mount, then poll every 60 seconds.
    refreshUnreadCount();
    const interval = setInterval(refreshUnreadCount, UNREAD_POLL_INTERVAL_MS);
    return () => clearInterval(interval);
  }, [refreshUnreadCount]);

  // When the user navigates to /notifications, reset the badge optimistically.
  // The actual count will refresh on the next poll.
  function handleBellClick() {
    setUnreadCount(0);
    navigate("/notifications");
  }

  const cappedBadge = unreadCount > 99 ? "99+" : unreadCount > 0 ? String(unreadCount) : null;

  return (
      <div className="flex min-h-screen bg-surface font-body">

        {/* Mobile overlay */}
        {sidebarOpen && (
            <div className="fixed inset-0 z-20 bg-slate-900/40 lg:hidden"
                 onClick={() => setSidebarOpen(false)} />
        )}

        {/* ── SIDEBAR ──────────────────────────────────────────────────────── */}
        <aside className={`fixed inset-y-0 left-0 z-30 flex w-60 flex-col border-r border-border
        bg-white transition-transform duration-200
        ${sidebarOpen ? "translate-x-0" : "-translate-x-full"} lg:translate-x-0`}>

          {/* Brand */}
          <div className="flex h-16 items-center gap-2.5 border-b border-border px-5 flex-shrink-0">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600
            text-white text-sm font-bold select-none">TT</div>
            <span className="font-semibold text-slate-900 text-[15px]">Talent Trade</span>
          </div>

          {/* Navigation */}
          <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-0.5">
            {NAV.map(({ to, label, Icon }) => (
                <NavLink key={to} to={to} onClick={() => setSidebarOpen(false)}
                         className={({ isActive }) =>
                             `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium
                 transition-colors group
                 ${isActive
                                 ? "bg-brand-50 text-brand-700"
                                 : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"}`
                         }
                >
                  {({ isActive }) => (
                      <>
                        <Icon className={`h-[18px] w-[18px] flex-shrink-0 transition-colors
                    ${isActive ? "text-brand-600" : "text-slate-400 group-hover:text-slate-600"}`} />
                        <span className="flex-1">{label}</span>
                        {/* Show unread badge next to Notifications in the sidebar */}
                        {to === "/notifications" && cappedBadge && (
                            <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full
                      bg-red-500 px-1 text-[10px] font-bold text-white leading-none">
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
                <p className="truncate text-sm font-medium text-slate-900">{user?.fullName}</p>
                <p className="truncate text-xs text-slate-400">{user?.role?.replace("ROLE_", "")}</p>
              </div>
            </div>
          </div>
        </aside>

        {/* ── MAIN AREA ────────────────────────────────────────────────────── */}
        <div className="flex flex-1 flex-col lg:pl-60">

          {/* Top navbar */}
          <header className="sticky top-0 z-10 flex h-16 items-center justify-between
          border-b border-border bg-white px-4 lg:px-6 flex-shrink-0">

            <button className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 lg:hidden"
                    onClick={() => setSidebarOpen(true)} aria-label="Open menu">
              <FiMenu className="h-5 w-5" />
            </button>

            {/* Search shortcut */}
            <div className="relative hidden sm:block w-64">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                <FiSearch className="h-4 w-4 text-slate-400" />
              </div>
              <input type="search" placeholder="Search the marketplace…" readOnly
                     onFocus={() => navigate("/marketplace")}
                     className="w-full cursor-pointer rounded-lg border border-border bg-slate-50
                py-2 pl-9 pr-4 text-sm text-slate-700 placeholder:text-slate-400
                focus:outline-none hover:border-slate-300 transition-colors" />
            </div>

            {/* Right actions */}
            <div className="flex items-center gap-1 ml-auto">

              {/* Bell with unread badge */}
              <button onClick={handleBellClick} aria-label={`Notifications${unreadCount > 0 ? ` (${unreadCount} unread)` : ""}`}
                      className="relative rounded-lg p-2 text-slate-500 hover:bg-slate-100 transition-colors">
                <FiBell className="h-5 w-5" />
                {cappedBadge && (
                    <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-[16px] items-center
                  justify-center rounded-full bg-red-500 px-1 text-[9px] font-bold text-white
                  leading-none ring-2 ring-white">
                  {cappedBadge}
                </span>
                )}
              </button>

              {/* Profile dropdown */}
              <div className="relative ml-1">
                <button onClick={() => setProfileOpen((o) => !o)} aria-label="Open profile menu"
                        aria-expanded={profileOpen}
                        className="flex items-center gap-2 rounded-lg p-1.5 hover:bg-slate-100 transition-colors">
                  <Avatar name={user?.fullName} size="sm" />
                </button>

                {profileOpen && (
                    <>
                      <div className="fixed inset-0 z-10" onClick={() => setProfileOpen(false)} />
                      <div className="absolute right-0 top-full z-20 mt-2 w-56 rounded-xl
                    border border-border bg-white shadow-lg overflow-hidden">
                        <div className="border-b border-border px-4 py-3">
                          <p className="font-medium text-slate-900 text-sm truncate">{user?.fullName}</p>
                          <p className="text-xs text-slate-400 truncate mt-0.5">{user?.email}</p>
                        </div>
                        <div className="p-1.5 space-y-0.5">
                          {[
                            { label: "View Profile",  Icon: FiUser,        to: "/profile"       },
                            { label: "Marketplace",   Icon: FiShoppingBag, to: "/marketplace"   },
                            { label: "My Meetings",   Icon: FiCalendar,    to: "/meetings"      },
                          ].map(({ label, Icon, to }) => (
                              <button key={to}
                                      onClick={() => { setProfileOpen(false); navigate(to); }}
                                      className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2
                            text-left text-sm text-slate-700 hover:bg-slate-50 transition-colors">
                                <Icon className="h-4 w-4 text-slate-400" />
                                {label}
                              </button>
                          ))}
                          <div className="border-t border-border my-1" />
                          <button onClick={handleLogout}
                                  className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2
                          text-left text-sm text-red-600 hover:bg-red-50 transition-colors">
                            <FiLogOut className="h-4 w-4" />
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
