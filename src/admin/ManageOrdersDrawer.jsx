import React, { useEffect, useState } from "react";
import { X, ChevronDown, ChevronUp } from "lucide-react";
import { supabase } from "../lib/supabaseClient";
import ConfirmDialog from "../components/ConfirmDialog";

// Slides in from the right, same treatment as the customer AccountDrawer.
export default function ManageOrdersDrawer({ open, onClose }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pendingToggle, setPendingToggle] = useState(null);
  const [expanded, setExpanded] = useState(null);
  const [details, setDetails] = useState({});
  const [detailsLoading, setDetailsLoading] = useState(null);

  const load = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("orders")
      .select(
        "id, total, order_status, payment_status, payment_method, shipping_address, created_at, profiles(name, email)"
      )
      .order("created_at", { ascending: false });
    if (error) console.error("Failed to load orders:", error.message);
    setOrders(data || []);
    setLoading(false);
  };

  useEffect(() => {
    if (!open) return;
    load();

    const channel = supabase
      .channel("orders-changes")
      .on("postgres_changes", { event: "*", schema: "public", table: "orders" }, () => load())
      .subscribe();

    return () => supabase.removeChannel(channel);
  }, [open]);

  const toggleExpand = async (order) => {
    const next = expanded === order.id ? null : order.id;
    setExpanded(next);
    if (next && !details[order.id]) {
      setDetailsLoading(order.id);
      const { data, error } = await supabase
        .from("order_items")
        .select("id, name, price, quantity")
        .eq("order_id", order.id)
        .order("id", { ascending: true });
      if (!error) setDetails((prev) => ({ ...prev, [order.id]: data || [] }));
      setDetailsLoading(null);
    }
  };

  const applyToggle = async () => {
    const order = pendingToggle;
    setPendingToggle(null);
    if (!order) return;

    const nextOrderStatus = order.order_status === "Pending" ? "Delivered" : "Pending";
    const nextPaymentStatus =
      order.payment_method === "Cash on Delivery"
        ? nextOrderStatus === "Delivered"
          ? "Paid"
          : "Pending"
        : order.payment_status;

    setOrders((prev) =>
      prev.map((o) =>
        o.id === order.id
          ? { ...o, order_status: nextOrderStatus, payment_status: nextPaymentStatus }
          : o
      )
    );
    const { error } = await supabase
      .from("orders")
      .update({ order_status: nextOrderStatus, payment_status: nextPaymentStatus })
      .eq("id", order.id);
    if (error) load();
  };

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
          <h2 className="font-display text-lg font-semibold text-espresso dark:text-cream">Manage orders</h2>
          <button onClick={onClose} aria-label="Close orders panel">
            <X size={20} className="text-espresso dark:text-cream" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-5">
          {loading ? (
            <p className="text-sm text-espresso-muted dark:text-sage">Loading orders…</p>
          ) : orders.length === 0 ? (
            <p className="text-sm text-espresso-muted dark:text-sage">No orders yet.</p>
          ) : (
            <div className="flex flex-col gap-3">
              {orders.map((order) => (
                <div
                  key={order.id}
                  className="rounded-2xl bg-white dark:bg-moss border border-border-light dark:border-border-dark overflow-hidden"
                >
                  <div className="flex items-center justify-between gap-3 p-4">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-espresso dark:text-cream truncate">
                        {order.profiles?.name || order.profiles?.email || "Unknown customer"}
                      </p>
                      <p className="text-xs text-espresso-muted dark:text-sage">
                        #{order.id.slice(0, 8)} · Rs {Number(order.total).toFixed(0)} · {order.payment_method}
                      </p>
                      {order.shipping_address && (
                        <p className="text-xs text-espresso-muted dark:text-sage truncate">
                          {order.shipping_address}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <div className="flex flex-col items-end gap-1.5">
                        <span
                          className={`text-xs px-3 py-1 rounded-full font-medium ${
                            order.payment_status === "Paid"
                              ? "bg-forest/10 dark:bg-sage/10 text-forest dark:text-sage"
                              : "bg-tomato-soft dark:bg-amber-soft text-tomato dark:text-amber"
                          }`}
                          title="Updates automatically — Cash on Delivery orders are marked Paid once delivered"
                        >
                          {order.payment_status === "Paid" ? "Paid" : "Unpaid"}
                        </span>
                        <button
                          onClick={() => setPendingToggle(order)}
                          className={`text-xs px-3 py-1.5 rounded-full font-medium ${
                            order.order_status === "Pending"
                              ? "bg-amber-soft text-amber"
                              : "bg-forest/10 dark:bg-sage/10 text-forest dark:text-sage"
                          }`}
                        >
                          {order.order_status}
                        </button>
                      </div>
                      <button
                        onClick={() => toggleExpand(order)}
                        aria-label="Show order details"
                        className="p-2 rounded-full bg-cream-soft dark:bg-moss-soft"
                      >
                        {expanded === order.id ? (
                          <ChevronUp size={16} className="text-espresso dark:text-cream" />
                        ) : (
                          <ChevronDown size={16} className="text-espresso dark:text-cream" />
                        )}
                      </button>
                    </div>
                  </div>

                  {expanded === order.id && (
                    <div className="border-t border-border-light dark:border-border-dark px-4 py-3 bg-cream-soft/50 dark:bg-moss-soft/50">
                      {detailsLoading === order.id ? (
                        <p className="text-xs text-espresso-muted dark:text-sage">Loading items…</p>
                      ) : (details[order.id] || []).length === 0 ? (
                        <p className="text-xs text-espresso-muted dark:text-sage">No items found for this order.</p>
                      ) : (
                        <ol className="flex flex-col gap-1.5">
                          {details[order.id].map((item, i) => (
                            <li
                              key={item.id}
                              className="flex items-center justify-between text-xs text-espresso dark:text-cream"
                            >
                              <span className="text-espresso-muted dark:text-sage w-5 shrink-0">{i + 1}.</span>
                              <span className="flex-1">{item.name} × {item.quantity}</span>
                              <span className="font-medium">Rs {Number(item.price * item.quantity).toFixed(0)}</span>
                            </li>
                          ))}
                        </ol>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </aside>

      <ConfirmDialog
        open={!!pendingToggle}
        title={pendingToggle?.order_status === "Pending" ? "Mark order as delivered?" : "Mark order as pending?"}
        message={
          pendingToggle
            ? pendingToggle.order_status === "Pending"
              ? "This will mark the order as delivered" +
                (pendingToggle.payment_method === "Cash on Delivery" ? " and set payment to Paid." : ".")
              : "This will move the order back to pending."
            : ""
        }
        onConfirm={applyToggle}
        onCancel={() => setPendingToggle(null)}
        confirmLabel="Confirm"
      />
    </>
  );
}
