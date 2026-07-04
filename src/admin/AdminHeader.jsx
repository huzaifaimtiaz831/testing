import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Leaf, LogOut, Sun, Moon, ClipboardList } from "lucide-react";
import { useTheme } from "../context/ThemeContext";
import { useAuth } from "../context/AuthContext";
import SearchBar from "../components/SearchBar";
import ManageOrdersDrawer from "./ManageOrdersDrawer";

// Mirrors the customer-facing Navbar layout: logo, search bar, theme toggle,
// then — instead of a basket/account button — a "Manage orders" shortcut
// that opens a side drawer (just like the customer account panel), and a
// direct logout button.
export default function AdminHeader({ search, setSearch }) {
  const { theme, toggleTheme } = useTheme();
  const { logout } = useAuth();
  const [ordersOpen, setOrdersOpen] = useState(false);

  return (
    <header className="sticky top-0 z-20 w-full mb-6 border-b border-border-light dark:border-border-dark bg-white/90 dark:bg-charcoal/90 backdrop-blur">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-3 sm:py-4 flex items-center gap-2 sm:gap-3 flex-wrap sm:flex-nowrap">
        <Link to="/admin" className="flex items-center gap-2 shrink-0">
          <Leaf size={22} className="text-forest dark:text-sage" />
          <span className="font-display text-lg sm:text-xl font-semibold text-espresso dark:text-cream hidden xs:inline">
            Admin · Harvest & Home
          </span>
        </Link>

        {typeof search === "string" && (
          <div className="hidden sm:flex flex-1">
            <SearchBar value={search} onChange={setSearch} />
          </div>
        )}

        <button
          onClick={toggleTheme}
          aria-label="Toggle light and dark mode"
          className="relative w-12 h-7 sm:w-14 sm:h-8 rounded-full flex items-center px-1 shrink-0 bg-cream-soft dark:bg-moss-soft border border-border-light dark:border-border-dark ml-auto sm:ml-0"
        >
          <div
            className="w-5 h-5 sm:w-6 sm:h-6 rounded-full flex items-center justify-center transition-transform bg-tomato dark:bg-amber"
            style={{ transform: theme === "dark" ? "translateX(20px)" : "translateX(0px)" }}
          >
            {theme === "dark" ? <Moon size={12} color="#fff" /> : <Sun size={12} color="#fff" />}
          </div>
        </button>

        <button
          onClick={() => setOrdersOpen(true)}
          className="flex items-center gap-1.5 px-3 py-2 rounded-full bg-cream-soft dark:bg-moss-soft shrink-0"
          aria-label="Manage orders"
        >
          <ClipboardList size={16} className="text-espresso dark:text-cream" />
          <span className="hidden xs:inline text-sm font-medium text-espresso dark:text-cream">
            Manage orders
          </span>
        </button>

        <button
          onClick={logout}
          aria-label="Log out"
          className="flex items-center gap-1.5 px-3 py-2 rounded-full bg-tomato-soft dark:bg-amber-soft shrink-0"
        >
          <LogOut size={16} className="text-tomato dark:text-amber" />
          <span className="hidden xs:inline text-sm font-medium text-tomato dark:text-amber">Log out</span>
        </button>
      </div>

      <ManageOrdersDrawer open={ordersOpen} onClose={() => setOrdersOpen(false)} />
    </header>
  );
}
