import React, { useMemo, useState } from "react";
import { Plus } from "lucide-react";
import AdminHeader from "./AdminHeader";
import CategoryPills from "../components/CategoryPills";
import ProductCard from "../components/ProductCard";
import ConfirmDialog from "../components/ConfirmDialog";
import Modal from "../components/Modal";
import { supabase } from "../lib/supabaseClient";
import { useVegetables } from "../context/VegetablesContext";

const emptyForm = { name: "", category: "Leafy Greens", price: "", unit: "kg" };

// The "+" tile sits in the grid exactly like a product card, at the end.
function AddTile({ onClick }) {
  return (
    <button
      onClick={onClick}
      className="flex flex-col items-center justify-center gap-2 rounded-2xl p-4 border-2 border-dashed border-forest/40 dark:border-sage/40 hover:bg-cream-soft dark:hover:bg-moss-soft transition-colors"
    >
      <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-forest dark:bg-sage flex items-center justify-center">
        <Plus size={28} className="text-white dark:text-charcoal" />
      </div>
      <span className="text-sm font-medium text-espresso-muted dark:text-sage">Add vegetable</span>
    </button>
  );
}

export default function AddProduct() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [form, setForm] = useState(emptyForm);
  const [file, setFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editingVeg, setEditingVeg] = useState(null); // vegetable being edited, or null when adding
  const [pendingSave, setPendingSave] = useState(false); // confirm dialog before committing an edit
  const [pendingDelete, setPendingDelete] = useState(null); // the veg object, or null
  const { vegetables, refetch } = useVegetables();

  const update = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const filtered = useMemo(() => {
    return vegetables.filter((v) => {
      const matchesSearch = v.name.toLowerCase().includes(search.toLowerCase());
      const matchesCategory = category === "All" || v.category === category;
      return matchesSearch && matchesCategory;
    });
  }, [vegetables, search, category]);

  const closeForm = () => {
    setFormOpen(false);
    setEditingVeg(null);
    setForm(emptyForm);
    setFile(null);
    setErrorMsg("");
  };

  const openAdd = () => {
    setEditingVeg(null);
    setForm(emptyForm);
    setFile(null);
    setErrorMsg("");
    setFormOpen(true);
  };

  const openEdit = (veg) => {
    setEditingVeg(veg);
    setForm({ name: veg.name, category: veg.category, price: String(veg.price), unit: veg.unit });
    setFile(null);
    setErrorMsg("");
    setFormOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editingVeg) {
      // Editing an existing vegetable needs confirmation before it's committed.
      setPendingSave(true);
    } else {
      doSave();
    }
  };

  const doSave = async () => {
    setPendingSave(false);
    setSaving(true);
    setErrorMsg("");

    let image_url = editingVeg?.image_url || null;
    if (file) {
      const path = `${Date.now()}-${file.name}`;
      const { error: uploadError } = await supabase.storage.from("vegetable-images").upload(path, file);
      if (uploadError) {
        setErrorMsg(uploadError.message);
        setSaving(false);
        return;
      }
      image_url = supabase.storage.from("vegetable-images").getPublicUrl(path).data.publicUrl;
    }

    const payload = {
      name: form.name,
      category: form.category,
      price: Number(form.price),
      unit: form.unit,
      image_url,
    };

    const { error } = editingVeg
      ? await supabase.from("vegetables").update(payload).eq("id", editingVeg.id)
      : await supabase.from("vegetables").insert(payload);

    setSaving(false);
    if (error) {
      setErrorMsg(error.message);
      return;
    }

    refetch(); // catalog updates immediately, no manual refresh needed
    closeForm();
  };

  const confirmDelete = async () => {
    const veg = pendingDelete;
    setPendingDelete(null);
    const { error } = await supabase.from("vegetables").delete().eq("id", veg.id);
    if (!error) refetch();
  };

  return (
    <div className="min-h-screen bg-cream dark:bg-charcoal transition-colors duration-300">
      <AdminHeader search={search} setSearch={setSearch} />
      <main className="max-w-5xl mx-auto px-4 sm:px-6 pb-6">
        <h1 className="font-display text-2xl font-semibold mb-4 text-espresso dark:text-cream">
          Manage vegetables
        </h1>

        <CategoryPills active={category} onChange={setCategory} adminMode />

        {/* same grid layout as the customer catalog — mode="admin" adds a
            red Edit button top-right and a Remove button on each card */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 sm:gap-5 pt-5">
          {filtered.map((veg) => (
            <ProductCard key={veg.id} veg={veg} mode="admin" onDelete={setPendingDelete} onEdit={openEdit} />
          ))}
          <AddTile onClick={openAdd} />
        </div>
      </main>

      <Modal open={formOpen} onClose={closeForm} title={editingVeg ? "Edit vegetable" : "Add a vegetable"}>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label className="text-xs text-espresso-muted dark:text-sage">Name</label>
            <input
              value={form.name}
              onChange={update("name")}
              required
              className="w-full mt-1 px-3 py-2 rounded-lg bg-cream-soft dark:bg-moss-soft outline-none text-sm text-espresso dark:text-cream"
            />
          </div>
          <div>
            <label className="text-xs text-espresso-muted dark:text-sage">Category</label>
            <select
              value={form.category}
              onChange={update("category")}
              className="w-full mt-1 px-3 py-2 rounded-lg bg-cream-soft dark:bg-moss-soft outline-none text-sm text-espresso dark:text-cream"
            >
              <option>Leafy Greens</option>
              <option>Root Vegetables</option>
              <option>Fruiting</option>
            </select>
          </div>
          <div className="flex gap-3">
            <div className="flex-1">
              <label className="text-xs text-espresso-muted dark:text-sage">Price (Rs)</label>
              <input
                value={form.price}
                onChange={update("price")}
                type="number"
                step="0.01"
                min="0"
                required
                className="w-full mt-1 px-3 py-2 rounded-lg bg-cream-soft dark:bg-moss-soft outline-none text-sm text-espresso dark:text-cream"
              />
            </div>
            <div className="flex-1">
              <label className="text-xs text-espresso-muted dark:text-sage">Unit</label>
              <input
                value={form.unit}
                onChange={update("unit")}
                required
                className="w-full mt-1 px-3 py-2 rounded-lg bg-cream-soft dark:bg-moss-soft outline-none text-sm text-espresso dark:text-cream"
              />
            </div>
          </div>
          <div>
            <label className="text-xs text-espresso-muted dark:text-sage">Image</label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="w-full mt-1 text-sm text-espresso dark:text-cream"
            />
            {editingVeg && !file && (
              <p className="text-xs text-espresso-muted dark:text-sage mt-1">
                Leave empty to keep the current image.
              </p>
            )}
          </div>

          {errorMsg && <p className="text-xs text-tomato dark:text-amber">{errorMsg}</p>}

          <button
            type="submit"
            disabled={saving}
            className="mt-1 w-full py-2.5 rounded-full font-medium bg-forest dark:bg-sage text-white dark:text-charcoal disabled:opacity-60"
          >
            {saving ? "Saving…" : editingVeg ? "Save changes" : "Save vegetable"}
          </button>
        </form>
      </Modal>

      <ConfirmDialog
        open={pendingSave}
        title="Save these changes?"
        message={`"${form.name}" will be updated in the catalog immediately.`}
        onConfirm={doSave}
        onCancel={() => setPendingSave(false)}
        confirmLabel="Save"
      />

      <ConfirmDialog
        open={!!pendingDelete}
        title="Remove this vegetable?"
        message={
          pendingDelete
            ? `"${pendingDelete.name}" will be removed from the catalog immediately. This can't be undone.`
            : ""
        }
        onConfirm={confirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
}
