import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import ProtectedRoute from "./ProtectedRoute";

/**
 * Client-side convenience gate only — NOT the real security boundary.
 * Every /api/admin/** request is independently enforced server-side by
 * SecurityConfig's role matcher AND @PreAuthorize on each controller
 * method, so even if this check were bypassed, the API itself refuses
 * non-admins. This just avoids showing a non-admin a broken admin UI and
 * redirects them somewhere useful instead.
 */
export default function AdminRoute({ children }) {
    const { user } = useAuth();
    const location = useLocation();

    return (
        <ProtectedRoute>
            {user?.role === "ROLE_ADMIN"
                ? children
                : <Navigate to="/dashboard" state={{ from: location }} replace />}
        </ProtectedRoute>
    );
}
