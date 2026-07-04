import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import CategoryPills from "../components/CategoryPills";
import ProductCard from "../components/ProductCard";
import CartDrawer from "../components/CartDrawer";
import { useCart } from "../context/CartContext";
import { useVegetables } from "../context/VegetablesContext";
import { useAuth } from "../context/AuthContext";

export default function Home() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [cartOpen, setCartOpen] = useState(false);
  const { cart, addItem, removeItem } = useCart();
  const { vegetables, loading } = useVegetables();
  const { isAdmin } = useAuth();
  const navigate = useNavigate();

  // Admins land here right after login (there's no separate admin
  // sign-in), so bounce them straight to their dashboard.
  useEffect(() => {
    if (isAdmin) navigate("/admin", { replace: true });
  }, [isAdmin]);

  const filtered = useMemo(() => {
    return vegetables.filter((v) => {
      const matchesSearch = v.name.toLowerCase().includes(search.toLowerCase());
      const matchesCategory = category === "All" || v.category === category;
      return matchesSearch && matchesCategory;
    });
  }, [vegetables, search, category]);

  return (
    <div className="min-h-screen bg-cream dark:bg-charcoal transition-colors duration-300">
      <Navbar search={search} setSearch={setSearch} onCartClick={() => setCartOpen(true)} />

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-5 sm:py-6">
        <CategoryPills active={category} onChange={setCategory} />

        {loading ? (
          <p className="text-center py-16 text-espresso-muted dark:text-sage">
            Loading today's harvest…
          </p>
        ) : filtered.length === 0 ? (
          <p className="text-center py-16 text-espresso-muted dark:text-sage">
            Nothing matches "{search}" in this basket yet.
          </p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 sm:gap-5 pt-5">
            {filtered.map((veg) => (
              <ProductCard
                key={veg.id}
                veg={veg}
                qty={cart[veg.id] || 0}
                onAdd={addItem}
                onRemove={removeItem}
              />
            ))}
          </div>
        )}
      </main>

      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
    </div>
  );
}