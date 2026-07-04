import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const isSupabaseConfigured =
  !!supabaseUrl &&
  !!supabaseAnonKey &&
  !supabaseUrl.includes("your-project-id") &&
  !supabaseAnonKey.includes("your-anon-public-key");

if (!isSupabaseConfigured) {
  console.warn(
    "Missing Supabase env vars — copy .env.example to .env and fill in " +
      "your project URL and anon key from the Supabase dashboard."
  );
}

// A placeholder URL/key is used when unconfigured so createClient never
// throws at import time (which would otherwise blank the entire app
// before React even renders). App.jsx checks isSupabaseConfigured and
// shows a setup screen instead of using this client until it's real.
export const supabase = createClient(
  isSupabaseConfigured ? supabaseUrl : "https://placeholder.supabase.co",
  isSupabaseConfigured ? supabaseAnonKey : "placeholder-key",
  {
    auth: {
      // By default Supabase persists the session in localStorage, so a
      // previous login survives page reloads and dev-server restarts —
      // which is why `npm run dev` kept landing on the admin dashboard.
      // Turning this off means every fresh load starts as a guest; a
      // login still works normally for the rest of that tab's lifetime,
      // it just isn't remembered once the tab/page is reloaded.
      persistSession: false,
    },
  }
);
