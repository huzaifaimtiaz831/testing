import React, { createContext, useContext, useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient";

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null); // { id, email, name, role, address } | null
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadProfile = async (authUser) => {
    if (!authUser) {
      setUser(null);
      return;
    }
    const { data: profile } = await supabase
      .from("profiles")
      .select("name, role, address")
      .eq("id", authUser.id)
      .single();

    setUser({
      id: authUser.id,
      email: authUser.email,
      name: profile?.name || authUser.email,
      role: profile?.role || "customer",
      address: profile?.address || "",
    });
  };

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      loadProfile(session?.user ?? null).finally(() => setLoading(false));
    });

    // Keeps `user` in sync across logins/logouts/token refreshes,
    // including if the session was set in another tab.
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      loadProfile(session?.user ?? null);
    });

    return () => listener.subscription.unsubscribe();
  }, []);

  const login = async (email, password) => {
    setError("");
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      setError(error.message);
      return false;
    }
    return true;
  };

  // Returns true on immediate login, "confirm" if Supabase is set to
  // require email confirmation before the account can sign in, or
  // false (with `error` set) if signup itself failed.
  const register = async (name, email, password) => {
    setError("");
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { name } },
    });
    if (error) {
      setError(error.message);
      return false;
    }
    return data.session ? true : "confirm";
  };

  const logout = () => supabase.auth.signOut();

  const refreshProfile = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    await loadProfile(session?.user ?? null);
  };

  return (
    <AuthContext.Provider
      value={{ user, loading, isAdmin: user?.role === "admin", error, login, register, logout, refreshProfile }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);