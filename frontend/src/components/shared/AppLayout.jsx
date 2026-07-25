import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  FiGrid,
  FiUser,
  FiZap,
  FiUsers,
  FiRefreshCw,
  FiStar,
  FiBell,
  FiSearch,
  FiCalendar,
  FiShoppingBag,   // NEW — Marketplace icon
  FiMenu,
  FiLogOut,
} from "react-icons/fi";
import { useAuth } from "../../context/AuthContext";
import Avatar from "../ui/Avatar";

const NAV = [
  { to: "/dashboard",   label: "Dashboard",    Icon: FiGrid        },
  { to: "/profile",     label: "Profile",       Icon: FiUser        },
  { to: "/marketplace", label: "Marketplace",   Icon: FiShoppingBag }, // NEW
  { to: "/skills",      label: "My Skills",     Icon: FiZap         },
  { to: "/matches",     label: "Matches",        Icon: FiUsers       },
  { to: "/trades",      label: "Trades",         Icon: FiRefreshCw   },
  { to: "/meetings",    label: "Meetings",       Icon: FiCalendar    },
  { to: "/ratings",     label: "Ratings",        Icon: FiStar        },
  { to: "/notifications",label: "Notifications", Icon: FiBell        },
  { to: "/search",      label: "Search",         Icon: FiSearch      },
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
            <div
                className="fixed inset-0 z-20 bg-slate-900/40 lg:hidden"
                onClick={() => setSidebarOpen(false)}
            />
        )}

        {/* ── SIDEBAR ──────────────────────────────────────────────────────── */}
        <aside
            className={`fixed inset-y-0 left-0 z-30 flex w-60 flex-col border-r border-border
          bg-white transition-transform duration-200
          ${sidebarOpen ? "translate-x-0" : "-translate-x-full"} lg:translate-x-0`}
        >
          {/* Brand */}
          <div className="flex h-16 items-center gap-2.5 border-b border-border px-5 flex-shrink-0">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600
            text-white text-sm font-bold select-none">
              TT
            </div>
            <span className="font-semibold text-slate-900 text-[15px]">Talent Trade</span>
          </div>

          {/* Navigation */}
          <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-0.5">
            {NAV.map(({ to, label, Icon }) => (
                <NavLink
                    key={to}
                    to={to}
                    onClick={() => setSidebarOpen(false)}
                    className={({ isActive }) =>
                        `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium
                 transition-colors group
                 ${isActive
                            ? "bg-brand-50 text-brand-700"
                            : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                        }`
                    }
                >
                  {({ isActive }) => (
                      <>
                        <Icon
                            className={`h-[18px] w-[18px] flex-shrink-0 transition-colors
                      ${isActive
                                ? "text-brand-600"
                                : "text-slate-400 group-hover:text-slate-600"
                            }`}
                        />
                        {label}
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
                <p className="truncate text-xs text-slate-400">
                  {user?.role?.replace("ROLE_", "")}
                </p>
              </div>
            </div>
          </div>
        </aside>

        {/* ── MAIN AREA ────────────────────────────────────────────────────── */}
        <div className="flex flex-1 flex-col lg:pl-60">

          {/* Top navbar */}
          <header className="sticky top-0 z-10 flex h-16 items-center justify-between
          border-b border-border bg-white px-4 lg:px-6 flex-shrink-0">

            <button
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 lg:hidden"
                onClick={() => setSidebarOpen(true)}
                aria-label="Open menu"
            >
              <FiMenu className="h-5 w-5" />
            </button>

            {/* Marketplace search shortcut */}
            <div className="relative hidden sm:block w-64">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                <FiSearch className="h-4 w-4 text-slate-400" />
              </div>
              <input
                  type="search"
                  placeholder="Search the marketplace…"
                  readOnly
                  onFocus={() => navigate("/marketplace")}
                  className="w-full cursor-pointer rounded-lg border border-border bg-slate-50
                py-2 pl-9 pr-4 text-sm text-slate-700 placeholder:text-slate-400
                focus:outline-none hover:border-slate-300 transition-colors"
              />
            </div>

            {/* Right actions */}
            <div className="flex items-center gap-1 ml-auto">
              <button
                  onClick={() => navigate("/notifications")}
                  className="relative rounded-lg p-2 text-slate-500 hover:bg-slate-100 transition-colors"
                  aria-label="Notifications"
              >
                <FiBell className="h-5 w-5" />
              </button>

              {/* Profile dropdown */}
              <div className="relative ml-1">
                <button
                    onClick={() => setProfileOpen((o) => !o)}
                    className="flex items-center gap-2 rounded-lg p-1.5 hover:bg-slate-100 transition-colors"
                    aria-label="Open profile menu"
                    aria-expanded={profileOpen}
                >
                  <Avatar name={user?.fullName} size="sm" />
                </button>

                {profileOpen && (
                    <>
                      <div className="fixed inset-0 z-10" onClick={() => setProfileOpen(false)} />
                      <div className="absolute right-0 top-full z-20 mt-2 w-56 rounded-xl
                    border border-border bg-white shadow-lg overflow-hidden">
                        <div className="border-b border-border px-4 py-3">
                          <p className="font-medium text-slate-900 text-sm truncate">
                            {user?.fullName}
                          </p>
                          <p className="text-xs text-slate-400 truncate mt-0.5">{user?.email}</p>
                        </div>
                        <div className="p-1.5 space-y-0.5">
                          <button
                              onClick={() => { setProfileOpen(false); navigate("/profile"); }}
                              className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2
                          text-left text-sm text-slate-700 hover:bg-slate-50 transition-colors"
                          >
                            <FiUser className="h-4 w-4 text-slate-400" />
                            View Profile
                          </button>
                          <button
                              onClick={() => { setProfileOpen(false); navigate("/marketplace"); }}
                              className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2
                          text-left text-sm text-slate-700 hover:bg-slate-50 transition-colors"
                          >
                            <FiShoppingBag className="h-4 w-4 text-slate-400" />
                            Marketplace
                          </button>
                          <button
                              onClick={() => { setProfileOpen(false); navigate("/meetings"); }}
                              className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2
                          text-left text-sm text-slate-700 hover:bg-slate-50 transition-colors"
                          >
                            <FiCalendar className="h-4 w-4 text-slate-400" />
                            My Meetings
                          </button>
                          <div className="border-t border-border my-1" />
                          <button
                              onClick={handleLogout}
                              className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2
                          text-left text-sm text-red-600 hover:bg-red-50 transition-colors"
                          >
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
