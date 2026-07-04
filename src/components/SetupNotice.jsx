import React from "react";
import { Leaf } from "lucide-react";

export default function SetupNotice() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-cream px-4">
      <div className="max-w-md w-full bg-white rounded-2xl p-6 sm:p-8 border border-border-light shadow-sm">
        <div className="flex items-center gap-2 mb-4">
          <Leaf size={22} className="text-forest" />
          <span className="font-display text-xl font-semibold text-espresso">Harvest & Home</span>
        </div>
        <h1 className="font-display text-lg font-semibold text-espresso mb-2">
          Supabase isn't connected yet
        </h1>
        <p className="text-sm text-espresso-muted mb-4">
          This app needs a Supabase project to store users, vegetables, and orders. Nothing is
          broken — you just need to finish setup:
        </p>
        <ol className="text-sm text-espresso-muted list-decimal list-inside space-y-1.5 mb-4">
          <li>Create a project at supabase.com</li>
          <li>Run <code className="bg-cream-soft px-1 rounded">schema.sql</code> in its SQL Editor</li>
          <li>
            Copy <code className="bg-cream-soft px-1 rounded">.env.example</code> to{" "}
            <code className="bg-cream-soft px-1 rounded">.env</code>
          </li>
          <li>Paste in your Project URL and anon key</li>
          <li>Stop the dev server (Ctrl+C) and run <code className="bg-cream-soft px-1 rounded">npm run dev</code> again</li>
        </ol>
        <p className="text-xs text-espresso-muted">
          Full walkthrough in <code className="bg-cream-soft px-1 rounded">README.md</code>.
        </p>
      </div>
    </div>
  );
}
