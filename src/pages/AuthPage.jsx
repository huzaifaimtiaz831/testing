import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Leaf } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function AuthPage() {
  const location = useLocation();
  const [mode, setMode] = useState(location.state?.mode === "register" ? "register" : "login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [info, setInfo] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const { user, isAdmin, login, register, error } = useAuth();
  const navigate = useNavigate();

  // Once useAuth's `user` becomes truthy (after login, or after register
  // if email confirmation is off), send them where they were headed —
  // admins always go to /admin regardless of where they started.
  useEffect(() => {
    if (!user) return;
    if (isAdmin) {
      navigate("/admin", { replace: true });
    } else {
      navigate(location.state?.from?.pathname || "/", { replace: true });
    }
  }, [user, isAdmin]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setInfo("");
    setSubmitting(true);

    if (mode === "login") {
      await login(email, password);
    } else {
      const result = await register(name, email, password);
      if (result === "confirm") {
        setInfo("Check your email to confirm your account, then log in.");
        setMode("login");
      }
    }
    setSubmitting(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-cream dark:bg-charcoal px-4 transition-colors duration-300">
      <div className="w-full max-w-sm">
        <div className="flex items-center gap-2 justify-center mb-6">
          <Leaf size={22} className="text-forest dark:text-sage" />
          <span className="font-display text-xl font-semibold text-espresso dark:text-cream">
            Harvest & Home
          </span>
        </div>

        <div className="flex mb-6 rounded-full bg-cream-soft dark:bg-moss-soft p-1">
          <button
            type="button"
            onClick={() => setMode("login")}
            className={`flex-1 py-2 rounded-full text-sm font-medium transition-colors ${
              mode === "login"
                ? "bg-forest dark:bg-sage text-white dark:text-charcoal"
                : "text-espresso-muted dark:text-sage"
            }`}
          >
            Log in
          </button>
          <button
            type="button"
            onClick={() => setMode("register")}
            className={`flex-1 py-2 rounded-full text-sm font-medium transition-colors ${
              mode === "register"
                ? "bg-forest dark:bg-sage text-white dark:text-charcoal"
                : "text-espresso-muted dark:text-sage"
            }`}
          >
            Register
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="bg-white dark:bg-moss rounded-2xl p-6 sm:p-8 border border-border-light dark:border-border-dark shadow-sm"
        >
          {mode === "register" && (
            <>
              <label className="text-xs text-espresso-muted dark:text-sage">Name</label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full mb-4 mt-1 px-3 py-2 rounded-lg bg-cream-soft dark:bg-moss-soft outline-none text-sm text-espresso dark:text-cream"
                required
              />
            </>
          )}

          <label className="text-xs text-espresso-muted dark:text-sage">Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full mb-4 mt-1 px-3 py-2 rounded-lg bg-cream-soft dark:bg-moss-soft outline-none text-sm text-espresso dark:text-cream"
            required
          />

          <label className="text-xs text-espresso-muted dark:text-sage">Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full mt-1 px-3 py-2 rounded-lg bg-cream-soft dark:bg-moss-soft outline-none text-sm text-espresso dark:text-cream"
            required
            minLength={mode === "register" ? 6 : undefined}
          />

          {error && <p className="text-xs text-tomato dark:text-amber mt-3">{error}</p>}
          {info && <p className="text-xs text-forest dark:text-sage mt-3">{info}</p>}

          <button
            type="submit"
            disabled={submitting}
            className="w-full mt-6 py-2.5 rounded-full font-medium bg-forest dark:bg-sage text-white dark:text-charcoal disabled:opacity-60"
          >
            {submitting ? "Please wait…" : mode === "login" ? "Log in" : "Create account"}
          </button>
        </form>

        <p className="text-xs text-center mt-4 text-espresso-muted dark:text-sage">
          New accounts start as customers. To make one an admin, run the
          promote-to-admin query from schema.sql in the Supabase SQL editor.
        </p>
      </div>
    </div>
  );
}