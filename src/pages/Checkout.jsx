import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import { useCart } from "../context/CartContext";
import { useVegetables } from "../context/VegetablesContext";
import { useAuth } from "../context/AuthContext";
import { supabase } from "../lib/supabaseClient";

export default function Checkout() {
  const { cart, cartCount, clearCart } = useCart();
  const { vegetables } = useVegetables();
  const { user, refreshProfile } = useAuth();
  const navigate = useNavigate();

  const [address, setAddress] = useState("");
  const [payment, setPayment] = useState("Cash on delivery");
  const [placing, setPlacing] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  // Prefill with whatever address was saved from a previous order
  useEffect(() => {
    if (user?.address) setAddress(user.address);
  }, [user]);

  const items = Object.entries(cart)
    .map(([id, qty]) => ({ veg: vegetables.find((v) => v.id === id), qty }))
    .filter((row) => row.veg);
  const total = items.reduce((sum, row) => sum + row.veg.price * row.qty, 0);

  const placeOrder = async (e) => {
    e.preventDefault();
    if (items.length === 0) return;
    setPlacing(true);
    setErrorMsg("");

    const { data: order, error: orderError } = await supabase
      .from("orders")
      .insert({
        user_id: user.id,
        total,
        shipping_address: address,
        payment_method: payment === "Cash on delivery" ? "Cash on Delivery" : "Card",
        payment_status: payment === "Cash on delivery" ? "Pending" : "Paid",
        order_status: "Pending",
      })
      .select()
      .single();

    if (orderError) {
      setErrorMsg(orderError.message);
      setPlacing(false);
      return;
    }

    const orderItems = items.map((row) => ({
      order_id: order.id,
      vegetable_id: row.veg.id,
      name: row.veg.name,
      price: row.veg.price,
      quantity: row.qty,
    }));
    const { error: itemsError } = await supabase.from("order_items").insert(orderItems);

    if (itemsError) {
      setPlacing(false);
      setErrorMsg(itemsError.message);
      return;
    }

    // Save/update the address on the profile so next checkout is prefilled
    await supabase.from("profiles").update({ address }).eq("id", user.id);
    await refreshProfile();

    setPlacing(false);
    clearCart();
    navigate("/");
  };

  return (
    <div className="min-h-screen bg-cream dark:bg-charcoal transition-colors duration-300">
      <Navbar />
      <main className="max-w-xl mx-auto px-4 sm:px-6 py-6">
        <h1 className="font-display text-2xl font-semibold mb-4 text-espresso dark:text-cream">Checkout</h1>
        <p className="text-sm text-espresso-muted dark:text-sage mb-6">
          {cartCount} item{cartCount !== 1 ? "s" : ""} · Total Rs {total.toFixed(0)}
        </p>

        <form
          onSubmit={placeOrder}
          className="bg-white dark:bg-moss rounded-2xl p-5 border border-border-light dark:border-border-dark"
        >
          <label className="text-xs text-espresso-muted dark:text-sage">Delivery address</label>
          <textarea
            rows={3}
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="123 Local St, Neighborhood"
            required
            className="w-full mt-1 mb-4 px-3 py-2 rounded-lg bg-cream-soft dark:bg-moss-soft outline-none text-sm text-espresso dark:text-cream"
          />
          <label className="text-xs text-espresso-muted dark:text-sage">Payment</label>
          <select
            value={payment}
            onChange={(e) => setPayment(e.target.value)}
            className="w-full mt-1 mb-6 px-3 py-2 rounded-lg bg-cream-soft dark:bg-moss-soft outline-none text-sm text-espresso dark:text-cream"
          >
            <option>Cash on delivery</option>
            <option>Card (Stripe)</option>
          </select>

          {errorMsg && <p className="text-xs text-tomato dark:text-amber mb-4">{errorMsg}</p>}

          <button
            type="submit"
            disabled={items.length === 0 || placing}
            className="w-full py-2.5 rounded-full font-medium bg-tomato dark:bg-amber text-white disabled:opacity-50"
          >
            {placing ? "Placing order…" : "Place order"}
          </button>
        </form>
      </main>
    </div>
  );
}