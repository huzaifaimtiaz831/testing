import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  Leaf,
  Sun,
  Moon,
  ShoppingBasket,
  Search as SearchIcon,
  X,
  LogIn,
  UserCircle,
  ArrowLeft,
} from "lucide-react";
import { useTheme } from "../context/ThemeContext";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import SearchBar from "./SearchBar";
import AccountDrawer from "./AccountDrawer";

// search is "lifted state" owned by Home.jsx and passed down,
// so Navbar stays reusable across pages that don't need search.
export default function Navbar({ search, setSearch, onCartClick }) {
  const { theme, toggleTheme } = useTheme();
  const { cartCount } = useCart();
  const { user } = useAuth();
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  return (
    <header className="sticky top-0 z-20 border-b border-border-light dark:border-border-dark bg-white/90 dark:bg-charcoal/90 backdrop-blur">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-3 sm:py-4 flex items-center gap-2 sm:gap-3">
        {location.pathname !== "/" && (
          <button
            onClick={() => navigate(-1)}
            aria-label="Go back"
            className="flex items-center gap-1 p-2 rounded-full bg-cream-soft dark:bg-moss-soft shrink-0"
          >
            <ArrowLeft size={18} className="text-espresso dark:text-cream" />
            <span className="hidden sm:inline text-sm text-espresso dark:text-cream pr-1">Back</span>
          </button>
        )}

        <Link to="/" className="flex items-center gap-2 shrink-0">
          <Leaf size={22} className="text-forest dark:text-sage" />
          <span className="font-display text-lg sm:text-xl font-semibold text-espresso dark:text-cream hidden xs:inline">
            Harvest & Home
          </span>
        </Link>

        {/* search: inline on tablet+, toggled icon on phone */}
        {typeof search === "string" && (
          <>
            <div className="hidden sm:flex flex-1">
              <SearchBar value={search} onChange={setSearch} />
            </div>
            <button
              className="sm:hidden ml-auto p-2 rounded-full bg-cream-soft dark:bg-moss-soft"
              onClick={() => setMobileSearchOpen((v) => !v)}
              aria-label="Toggle search"
            >
              {mobileSearchOpen ? (
                <X size={18} className="text-espresso dark:text-cream" />
              ) : (
                <SearchIcon size={18} className="text-espresso dark:text-cream" />
              )}
            </button>
          </>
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

        {onCartClick && (
          <button
            onClick={onCartClick}
            className="flex items-center gap-1.5 px-3 py-2 rounded-full bg-tomato-soft dark:bg-amber-soft shrink-0"
            aria-label="Open cart"
          >
            <ShoppingBasket size={16} className="text-tomato dark:text-amber" />
            <span className="text-sm font-medium text-tomato dark:text-amber">{cartCount}</span>
          </button>
        )}

        {user ? (
          <button
            onClick={() => setAccountOpen(true)}
            className="flex items-center gap-1.5 px-3 py-2 rounded-full bg-cream-soft dark:bg-moss-soft shrink-0"
            aria-label="Open account panel"
          >
            <UserCircle size={18} className="text-espresso dark:text-cream" />
            <span className="hidden xs:inline text-sm font-medium text-espresso dark:text-cream">
              {user.name?.split(" ")[0] || "Account"}
            </span>
          </button>
        ) : (
          <div className="flex items-center gap-2 shrink-0">
            <Link
              to="/login"
              className="px-3 py-2 rounded-full text-sm font-medium bg-cream-soft dark:bg-moss-soft text-espresso dark:text-cream"
            >
              Log in
            </Link>
            <Link
              to="/login"
              state={{ mode: "register" }}
              className="hidden sm:flex items-center gap-1.5 px-3 py-2 rounded-full text-sm font-medium bg-forest dark:bg-sage text-white dark:text-charcoal"
            >
              <LogIn size={14} />
              Register
            </Link>
          </div>
        )}
      </div>

      {typeof search === "string" && mobileSearchOpen && (
        <div className="sm:hidden px-4 pb-3">
          <SearchBar value={search} onChange={setSearch} />
        </div>
      )}

      {user && <AccountDrawer open={accountOpen} onClose={() => setAccountOpen(false)} />}
    </header>
  );
}