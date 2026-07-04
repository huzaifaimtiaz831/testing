import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { ThemeProvider } from "./context/ThemeContext";
import { CartProvider } from "./context/CartContext";
import { AuthProvider } from "./context/AuthContext";
import { VegetablesProvider } from "./context/VegetablesContext";
import ProtectedRoute from "./routes/ProtectedRoute";
import SetupNotice from "./components/SetupNotice";
import { isSupabaseConfigured } from "./lib/supabaseClient";

import AuthPage from "./pages/AuthPage";
import Home from "./pages/Home";
import Checkout from "./pages/Checkout";

import AdminAddProduct from "./admin/AddProduct";

function AppRoutes() {
  return (
    <Routes>
      {/* Public — guests can browse and add to cart without an account */}
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<AuthPage />} />

      {/* Requires login (customer or admin), not guest */}
      <Route
        path="/checkout"
        element={
          <ProtectedRoute>
            <Checkout />
          </ProtectedRoute>
        }
      />

      {/* Admin only — a single catalog screen; orders now live in a
          slide-out drawer opened from the admin header, not a separate page */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute requireAdmin>
            <AdminAddProduct />
          </ProtectedRoute>
        }
      />
      <Route path="/admin/add-item" element={<Navigate to="/admin" replace />} />
      <Route path="/admin/orders" element={<Navigate to="/admin" replace />} />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  if (!isSupabaseConfigured) return <SetupNotice />;

  return (
    <ThemeProvider>
      <AuthProvider>
        <CartProvider>
          <VegetablesProvider>
            <AppRoutes />
          </VegetablesProvider>
        </CartProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}