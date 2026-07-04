import React, { createContext, useContext, useMemo, useState } from "react";

const CartContext = createContext();

export function CartProvider({ children }) {
  // cart shape: { [vegetableId]: quantity }
  const [cart, setCart] = useState({});

  const addItem = (id) => setCart((c) => ({ ...c, [id]: (c[id] || 0) + 1 }));

  const removeItem = (id) =>
    setCart((c) => {
      const next = { ...c };
      if (!next[id]) return next;
      if (next[id] <= 1) delete next[id];
      else next[id] -= 1;
      return next;
    });

  const clearCart = () => setCart({});

  const cartCount = useMemo(
    () => Object.values(cart).reduce((sum, qty) => sum + qty, 0),
    [cart]
  );

  return (
    <CartContext.Provider value={{ cart, addItem, removeItem, clearCart, cartCount }}>
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);
