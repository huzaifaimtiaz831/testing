import React from "react";
import { Search } from "lucide-react";

export default function SearchBar({ value, onChange }) {
  return (
    <div className="flex items-center gap-2 flex-1 min-w-0 px-3 py-2 rounded-full bg-cream-soft dark:bg-moss-soft">
      <Search size={16} className="text-espresso-muted dark:text-sage shrink-0" />
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Search today's harvest…"
        aria-label="Search vegetables"
        className="bg-transparent outline-none text-sm flex-1 min-w-0 text-espresso dark:text-cream placeholder:text-espresso-muted dark:placeholder:text-sage"
      />
    </div>
  );
}
