import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import AdminRoute     from "./components/AdminRoute";
import UserRoute      from "./components/UserRoute";

// ── Public pages ──────────────────────────────────────────────────────────────
import LandingPage    from "./pages/LandingPage";
import Login          from "./pages/Login";
import Register       from "./pages/Register";
import VerifyEmail    from "./pages/VerifyEmail";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword  from "./pages/ResetPassword";

// ── User pages ────────────────────────────────────────────────────────────────
import Dashboard     from "./pages/Dashboard";
import Profile       from "./pages/Profile";
import Skills        from "./pages/Skills";
import Matches       from "./pages/Matches";
import MyMatches     from "./pages/MyMatches";
import Trades        from "./pages/Trades";
import Ratings       from "./pages/Ratings";
import Notifications from "./pages/Notifications";
import Search        from "./pages/Search";
import Meetings      from "./pages/Meetings";
import Marketplace   from "./pages/MarketPlace";

// ── Admin pages ───────────────────────────────────────────────────────────────
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminUsers     from "./pages/admin/AdminUsers";
import AdminSkills    from "./pages/admin/AdminSkills";
import AdminTrades    from "./pages/admin/AdminTrades";
import AdminReviews   from "./pages/admin/AdminReviews";

/*
 * Route guard wrappers:
 *
 * <Protected>  → any valid JWT (redirects to /login if unauthenticated)
 * <User>       → ROLE_USER only; ROLE_ADMIN is redirected to /admin
 * <Admin>      → ROLE_ADMIN only; ROLE_USER is redirected to /dashboard
 *
 * These are client-side UX guards. All /api/admin/** endpoints
 * are independently enforced by Spring Security on the backend.
 */
function Protected({ children }) { return <ProtectedRoute>{children}</ProtectedRoute>; }
function User({ children })      { return <UserRoute>{children}</UserRoute>;           }
function Admin({ children })     { return <AdminRoute>{children}</AdminRoute>;         }

export default function App() {
    return (
        <BrowserRouter>
            <AuthProvider>
                <Routes>

                    {/* ── Public (no auth required) ─────────────────────────────────── */}
                    <Route path="/"                element={<LandingPage />} />
                    <Route path="/login"           element={<Login />} />
                    <Route path="/register"        element={<Register />} />
                    <Route path="/verify-email"    element={<VerifyEmail />} />
                    <Route path="/forgot-password" element={<ForgotPassword />} />
                    <Route path="/reset-password"  element={<ResetPassword />} />

                    {/* ── User pages (ROLE_USER; admin → /admin) ───────────────────── */}
                    <Route path="/dashboard"     element={<User><Dashboard /></User>}     />
                    <Route path="/profile"       element={<User><Profile /></User>}       />
                    <Route path="/profile/:id"   element={<Protected><Profile /></Protected>} />
                    <Route path="/skills"        element={<User><Skills /></User>}        />
                    <Route path="/matches"       element={<User><Matches /></User>}       />
                    <Route path="/my-matches"    element={<User><MyMatches /></User>}     />
                    <Route path="/trades"        element={<User><Trades /></User>}        />
                    <Route path="/ratings"       element={<User><Ratings /></User>}       />
                    <Route path="/notifications" element={<User><Notifications /></User>} />
                    <Route path="/search"        element={<User><Search /></User>}        />
                    <Route path="/meetings"      element={<User><Meetings /></User>}      />
                    <Route path="/marketplace"   element={<User><Marketplace /></User>}   />

                    {/* ── Admin pages (ROLE_ADMIN; user → /dashboard) ──────────────── */}
                    <Route path="/admin"         element={<Admin><AdminDashboard /></Admin>} />
                    <Route path="/admin/users"   element={<Admin><AdminUsers /></Admin>}    />
                    <Route path="/admin/skills"  element={<Admin><AdminSkills /></Admin>}   />
                    <Route path="/admin/trades"  element={<Admin><AdminTrades /></Admin>}   />
                    <Route path="/admin/reviews" element={<Admin><AdminReviews /></Admin>}  />

                    {/* ── Catch-all ─────────────────────────────────────────────────── */}
                    <Route path="*" element={<Navigate to="/" replace />} />

                </Routes>
            </AuthProvider>
        </BrowserRouter>
    );
}
