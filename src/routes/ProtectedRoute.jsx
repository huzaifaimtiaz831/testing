import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function FullScreenLoader() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-cream dark:bg-charcoal text-espresso dark:text-cream text-sm">
      Loading…
    </div>
  );
}

// requireAdmin=true  -> only the admin role can pass, everyone else -> "/"
// requireAdmin=false -> any logged-in user (admin or customer) can pass,
//                        guests get sent to /login and bounced back here after
export default function ProtectedRoute({ requireAdmin = false, children }) {
  const { user, isAdmin, loading } = useAuth();
  const location = useLocation();

  if (loading) return <FullScreenLoader />;
  if (!user) return <Navigate to="/login" state={{ from: location }} replace />;
  if (requireAdmin && !isAdmin) return <Navigate to="/" replace />;

  return children;
}