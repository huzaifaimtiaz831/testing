import React from "react";
import { Plus, Minus, Pencil } from "lucide-react";

// mode="customer" (default): image, name, price, Add/qty controls.
// mode="admin": same layout, plus a red Edit button pinned top-right of
// the card, and a Delete/Remove button instead of Add/qty —
// used on the "manage vegetables" admin page.
export default function ProductCard({ veg, qty, onAdd, onRemove, mode = "customer", onDelete, onEdit }) {
  return (
    <div className="relative flex flex-col items-center gap-2 rounded-2xl p-4 bg-white dark:bg-moss border border-border-light dark:border-border-dark shadow-sm">
      {mode === "admin" && onEdit && (
        <button
          onClick={() => onEdit(veg)}
          aria-label={`Edit ${veg.name}`}
          title="Edit"
          className="absolute top-2 right-2 w-7 h-7 rounded-full flex items-center justify-center bg-red-600 hover:bg-red-700 transition-colors"
        >
          <Pencil size={13} className="text-white" />
        </button>
      )}

      {veg.image_url ? (
        <img
          src={veg.image_url}
          alt={veg.name}
          className="w-16 h-16 sm:w-20 sm:h-20 object-cover rounded-xl"
        />
      ) : (
        <div className="text-4xl sm:text-5xl" aria-hidden="true">
          {veg.emoji || "🥬"}
        </div>
      )}

      <div className="font-display font-semibold text-sm sm:text-base text-center text-espresso dark:text-cream">
        {veg.name}
      </div>
      <div className="text-xs text-espresso-muted dark:text-sage">per {veg.unit}</div>

      <div className="text-base font-semibold text-tomato dark:text-amber">
        Rs {Number(veg.price).toFixed(0)}
      </div>

      {mode === "admin" ? (
        <button
          onClick={() => onDelete(veg)}
          aria-label={`Remove ${veg.name}`}
          className="mt-1 w-8 h-8 rounded-full flex items-center justify-center bg-tomato-soft dark:bg-amber-soft transition-transform active:scale-95"
        >
          <Minus size={16} className="text-tomato dark:text-amber" />
        </button>
      ) : qty === 0 ? (
        <button
          onClick={() => onAdd(veg.id)}
          className="mt-1 text-sm px-4 py-1.5 rounded-full font-medium bg-forest dark:bg-sage text-white dark:text-charcoal transition-transform active:scale-95"
        >
          Add
        </button>
      ) : (
        <div className="mt-1 flex items-center gap-3 px-2 py-1 rounded-full bg-cream-soft dark:bg-moss-soft">
          <button
            onClick={() => onRemove(veg.id)}
            aria-label={`Remove one ${veg.name}`}
            className="w-6 h-6 rounded-full flex items-center justify-center bg-tomato-soft dark:bg-amber-soft"
          >
            <Minus size={14} className="text-tomato dark:text-amber" />
          </button>
          <span className="text-sm font-medium w-4 text-center text-espresso dark:text-cream">{qty}</span>
          <button
            onClick={() => onAdd(veg.id)}
            aria-label={`Add one ${veg.name}`}
            className="w-6 h-6 rounded-full flex items-center justify-center bg-forest dark:bg-sage"
          >
            <Plus size={14} className="text-white dark:text-charcoal" />
          </button>
        </div>
      )}
    </div>
  );
}
