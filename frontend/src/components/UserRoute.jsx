import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import ProtectedRoute from "./ProtectedRoute";

/**
 * Mirrors AdminRoute in reverse: blocks ROLE_ADMIN accounts from the
 * regular user-facing pages (Dashboard, Profile, Marketplace, Trades,
 * etc.), redirecting them to the admin console instead.
 *
 * Same caveat as AdminRoute — this is a client-side UX convenience, not a
 * security boundary. The real enforcement for /api/admin/** already exists
 * server-side; the reverse case (admin visiting user pages) was never a
 * security concern to begin with, since every /api/** endpoint an admin
 * account can reach is one they're independently authorized for anyway.
 * This guard exists purely so admins get the clean, separated UI that was
 * asked for, not because ROLE_USER pages are unsafe for a ROLE_ADMIN to load.
 */
export default function UserRoute({ children }) {
    const { user } = useAuth();
    const location = useLocation();

    return (
        <ProtectedRoute>
            {user?.role === "ROLE_ADMIN"
                ? <Navigate to="/admin" state={{ from: location }} replace />
                : children}
        </ProtectedRoute>
    );
}
