import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";

// Auth pages
import Login          from "./pages/Login";
import Register       from "./pages/Register";
import VerifyEmail    from "./pages/VerifyEmail";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword  from "./pages/ResetPassword";

// App pages
import Dashboard     from "./pages/Dashboard";
import Profile       from "./pages/Profile";
import Skills        from "./pages/Skills";
import Matches       from "./pages/Matches";
import Trades        from "./pages/Trades";
import Ratings       from "./pages/Ratings";
import Notifications from "./pages/Notifications";
import Search        from "./pages/Search";
import Meetings      from "./pages/Meetings";
import Marketplace   from "./pages/Marketplace";   // NEW

function Protected({ children }) {
  return <ProtectedRoute>{children}</ProtectedRoute>;
}

export default function App() {
  return (
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            {/* ── Public ──────────────────────────────────────────────────── */}
            <Route path="/"                element={<Navigate to="/login" replace />} />
            <Route path="/login"           element={<Login />} />
            <Route path="/register"        element={<Register />} />
            <Route path="/verify-email"    element={<VerifyEmail />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password"  element={<ResetPassword />} />

            {/* ── Protected ───────────────────────────────────────────────── */}
            <Route path="/dashboard"     element={<Protected><Dashboard /></Protected>} />
            <Route path="/profile"       element={<Protected><Profile /></Protected>} />
            <Route path="/profile/:id"   element={<Protected><Profile /></Protected>} />
            <Route path="/skills"        element={<Protected><Skills /></Protected>} />
            <Route path="/matches"       element={<Protected><Matches /></Protected>} />
            <Route path="/trades"        element={<Protected><Trades /></Protected>} />
            <Route path="/ratings"       element={<Protected><Ratings /></Protected>} />
            <Route path="/notifications" element={<Protected><Notifications /></Protected>} />
            <Route path="/search"        element={<Protected><Search /></Protected>} />
            <Route path="/meetings"      element={<Protected><Meetings /></Protected>} />
            <Route path="/marketplace"   element={<Protected><Marketplace /></Protected>} />   {/* NEW */}

            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
  );
}
