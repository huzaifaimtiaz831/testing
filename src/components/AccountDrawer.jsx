import React, { useEffect, useState } from "react";
import { X, LogOut, User, Clock, Save } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { supabase } from "../lib/supabaseClient";

export default function AccountDrawer({ open, onClose }) {
  const { user, logout, refreshProfile } = useAuth();
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState("");

  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    setName(user.name || "");
    setAddress(user.address || "");
  }, [user]);

  useEffect(() => {
    if (!open || !user) return;
    let cancelled = false;

    (async () => {
      setOrdersLoading(true);
      const { data } = await supabase
        .from("orders")
        .select(
          "id, total, order_status, payment_status, payment_method, created_at, order_items(name, price, quantity, vegetables(image_url))"
        )
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });
      if (!cancelled) {
        setOrders(data || []);
        setOrdersLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [open, user]);

  const saveSettings = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSavedMsg("");
    await supabase.from("profiles").update({ name, address }).eq("id", user.id);
    await refreshProfile();
    setSaving(false);
    setSavedMsg("Saved.");
  };

  if (!user) return null;

  return (
    <>
      <div
        onClick={onClose}
        className={`fixed inset-0 bg-black/40 z-40 transition-opacity ${
          open ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        }`}
      />
      <aside
        className={`fixed inset-y-0 right-0 z-50 h-screen w-full sm:w-[440px] lg:w-[500px] max-w-full bg-cream dark:bg-charcoal border-l border-border-light dark:border-border-dark shadow-xl transition-transform duration-300 flex flex-col ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
        aria-hidden={!open}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-border-light dark:border-border-dark">
          <h2 className="font-display text-lg font-semibold text-espresso dark:text-cream">My account</h2>
          <button onClick={onClose} aria-label="Close account panel">
            <X size={20} className="text-espresso dark:text-cream" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-5 flex flex-col gap-8">
          {/* Settings */}
          <section>
            <div className="flex items-center gap-2 mb-3">
              <User size={16} className="text-forest dark:text-sage" />
              <h3 className="text-sm font-semibold text-espresso dark:text-cream">Account settings</h3>
            </div>
            <form onSubmit={saveSettings} className="flex flex-col gap-3">
              <div>
                <label className="text-xs text-espresso-muted dark:text-sage">Name</label>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full mt-1 px-3 py-2 rounded-lg bg-cream-soft dark:bg-moss-soft outline-none text-sm text-espresso dark:text-cream"
                />
              </div>
              <div>
                <label className="text-xs text-espresso-muted dark:text-sage">Email</label>
                <input
                  value={user.email}
                  disabled
                  className="w-full mt-1 px-3 py-2 rounded-lg bg-cream-soft dark:bg-moss-soft outline-none text-sm text-espresso-muted dark:text-sage"
                />
              </div>
              <div>
                <label className="text-xs text-espresso-muted dark:text-sage">Delivery address</label>
                <textarea
                  rows={3}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="123 Local St, Neighborhood"
                  className="w-full mt-1 px-3 py-2 rounded-lg bg-cream-soft dark:bg-moss-soft outline-none text-sm text-espresso dark:text-cream"
                />
                <p className="text-xs text-espresso-muted dark:text-sage mt-1">
                  This is the address that's prefilled automatically at checkout.
                </p>
              </div>
              <button
                type="submit"
                disabled={saving}
                className="flex items-center justify-center gap-2 mt-1 py-2 rounded-full text-sm font-medium bg-forest dark:bg-sage text-white dark:text-charcoal disabled:opacity-60"
              >
                <Save size={14} />
                {saving ? "Saving…" : "Save changes"}
              </button>
              {savedMsg && <p className="text-xs text-forest dark:text-sage text-center">{savedMsg}</p>}
            </form>
          </section>

          {/* Order history */}
          <section>
            <div className="flex items-center gap-2 mb-3">
              <Clock size={16} className="text-forest dark:text-sage" />
              <h3 className="text-sm font-semibold text-espresso dark:text-cream">Past orders</h3>
            </div>

            {ordersLoading ? (
              <p className="text-sm text-espresso-muted dark:text-sage">Loading your orders…</p>
            ) : orders.length === 0 ? (
              <p className="text-sm text-espresso-muted dark:text-sage">
                No orders yet — your past orders will show up here once you check out.
              </p>
            ) : (
              <div className="flex flex-col gap-3">
                {orders.map((order) => (
                  <div
                    key={order.id}
                    className="rounded-2xl p-4 bg-white dark:bg-moss border border-border-light dark:border-border-dark"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs text-espresso-muted dark:text-sage">
                        #{order.id.slice(0, 8)} · {new Date(order.created_at).toLocaleDateString()}
                      </span>
                      <span className="text-sm font-semibold text-espresso dark:text-cream">
                        Rs {Number(order.total).toFixed(0)}
                      </span>
                    </div>

                    <div className="flex -space-x-2 mb-3">
                      {order.order_items.slice(0, 6).map((item, i) =>
                        item.vegetables?.image_url ? (
                          <img
                            key={i}
                            src={item.vegetables.image_url}
                            alt={item.name}
                            title={`${item.name} × ${item.quantity}`}
                            className="w-8 h-8 rounded-full object-cover border-2 border-white dark:border-moss"
                          />
                        ) : (
                          <div
                            key={i}
                            title={`${item.name} × ${item.quantity}`}
                            className="w-8 h-8 rounded-full flex items-center justify-center text-sm bg-cream-soft dark:bg-moss-soft border-2 border-white dark:border-moss"
                          >
                            🥬
                          </div>
                        )
                      )}
                    </div>

                    <div className="flex gap-2 flex-wrap">
                      <span
                        className={`text-xs px-2.5 py-1 rounded-full font-medium ${
                          order.order_status === "Delivered"
                            ? "bg-forest/10 dark:bg-sage/10 text-forest dark:text-sage"
                            : "bg-amber-soft text-amber"
                        }`}
                      >
                        Delivery: {order.order_status}
                      </span>
                      <span
                        className={`text-xs px-2.5 py-1 rounded-full font-medium ${
                          order.payment_status === "Paid"
                            ? "bg-forest/10 dark:bg-sage/10 text-forest dark:text-sage"
                            : "bg-tomato-soft dark:bg-amber-soft text-tomato dark:text-amber"
                        }`}
                      >
                        Payment: {order.payment_status === "Paid" ? "Paid" : "Unpaid"} ({order.payment_method})
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        <div className="px-5 py-4 border-t border-border-light dark:border-border-dark">
          <button
            onClick={logout}
            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-full text-sm font-medium bg-tomato-soft dark:bg-amber-soft text-tomato dark:text-amber"
          >
            <LogOut size={15} />
            Log out
          </button>
        </div>
      </aside>
    </>
  );
}