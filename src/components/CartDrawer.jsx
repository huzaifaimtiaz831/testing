import React from "react";
import { X, Plus, Minus } from "lucide-react";
import { useCart } from "../context/CartContext";
import { useVegetables } from "../context/VegetablesContext";
import { Link } from "react-router-dom";

// Slides in from the right on desktop, full-width sheet on phone.
export default function CartDrawer({ open, onClose }) {
  const { cart, addItem, removeItem, cartCount } = useCart();
  const { vegetables } = useVegetables();

  const items = Object.entries(cart)
    .map(([id, qty]) => ({ veg: vegetables.find((v) => v.id === id), qty }))
    .filter((row) => row.veg);

  const total = items.reduce((sum, row) => sum + row.veg.price * row.qty, 0);

  return (
    <>
      {/* backdrop */}
      <div
        onClick={onClose}
        className={`fixed inset-0 bg-black/40 z-30 transition-opacity ${
          open ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        }`}
      />

      <aside
        className={`fixed top-0 right-0 z-40 h-full w-full sm:w-96 bg-cream dark:bg-charcoal border-l border-border-light dark:border-border-dark shadow-xl transition-transform duration-300 flex flex-col ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
        aria-hidden={!open}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-border-light dark:border-border-dark">
          <h2 className="font-display text-lg font-semibold text-espresso dark:text-cream">
            Your basket ({cartCount})
          </h2>
          <button onClick={onClose} aria-label="Close cart">
            <X size={20} className="text-espresso dark:text-cream" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4 flex flex-col gap-3">
          {items.length === 0 ? (
            <p className="text-sm text-espresso-muted dark:text-sage text-center pt-10">
              Your basket is empty. Add something fresh from today's harvest.
            </p>
          ) : (
            items.map(({ veg, qty }) => (
              <div key={veg.id} className="flex items-center gap-3">
                <span className="text-2xl">{veg.emoji}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-espresso dark:text-cream truncate">{veg.name}</p>
                  <p className="text-xs text-espresso-muted dark:text-sage">Rs {veg.price.toFixed(0)} / {veg.unit}</p>
                </div>
                <div className="flex items-center gap-2 px-2 py-1 rounded-full bg-cream-soft dark:bg-moss-soft shrink-0">
                  <button onClick={() => removeItem(veg.id)} aria-label={`Remove one ${veg.name}`}>
                    <Minus size={13} className="text-espresso-muted dark:text-sage" />
                  </button>
                  <span className="text-sm w-4 text-center text-espresso dark:text-cream">{qty}</span>
                  <button onClick={() => addItem(veg.id)} aria-label={`Add one ${veg.name}`}>
                    <Plus size={13} className="text-forest dark:text-amber" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="px-5 py-4 border-t border-border-light dark:border-border-dark">
          <div className="flex justify-between text-sm mb-3 text-espresso dark:text-cream">
            <span>Total</span>
            <span className="font-semibold">Rs {total.toFixed(0)}</span>
          </div>
          <Link
            to="/checkout"
            onClick={onClose}
            className={`block text-center w-full py-2.5 rounded-full font-medium text-white dark:text-charcoal transition-opacity ${
              items.length === 0 ? "bg-forest/40 dark:bg-sage/40 pointer-events-none" : "bg-forest dark:bg-sage"
            }`}
          >
            Go to checkout
          </Link>
        </div>
      </aside>
    </>
  );
}
