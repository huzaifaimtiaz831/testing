import React, { useMemo, useState } from "react";
import { Settings2, Plus, Pencil, Trash2, Check } from "lucide-react";
import { CATEGORIES } from "../data/vegetables";
import { useVegetables } from "../context/VegetablesContext";
import { supabase } from "../lib/supabaseClient";
import Modal from "./Modal";
import ConfirmDialog from "./ConfirmDialog";

const EXTRA_KEY = "hh_extra_categories";

function loadExtra() {
  try {
    return JSON.parse(localStorage.getItem(EXTRA_KEY) || "[]");
  } catch {
    return [];
  }
}
function saveExtra(list) {
  localStorage.setItem(EXTRA_KEY, JSON.stringify(list));
}

export default function CategoryPills({ active, onChange, adminMode = false }) {
  const { vegetables, refetch } = useVegetables();
  const [extra, setExtra] = useState(loadExtra());
  const [manageOpen, setManageOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const [renaming, setRenaming] = useState(null); // { old, value }
  const [pendingDelete, setPendingDelete] = useState(null);
  const [editingTree, setEditingTree] = useState(null); // category name whose vegetable checklist is open

  const categories = useMemo(() => {
    const fromVegs = vegetables.map((v) => v.category).filter(Boolean);
    return Array.from(new Set([...CATEGORIES.filter((c) => c !== "All"), ...fromVegs, ...extra]));
  }, [vegetables, extra]);

  const addCategory = () => {
    const name = newName.trim();
    if (!name || categories.includes(name)) return;
    const next = [...extra, name];
    setExtra(next);
    saveExtra(next);
    setNewName("");
  };

  const confirmRename = async () => {
    if (!renaming) return;
    const { old, value } = renaming;
    const name = value.trim();
    setRenaming(null);
    if (!name || name === old) return;
    await supabase.from("vegetables").update({ category: name }).eq("category", old);
    setExtra((prev) => {
      const next = prev.map((c) => (c === old ? name : c));
      saveExtra(next);
      return next;
    });
    if (active === old) onChange(name);
    refetch();
  };

  const confirmDeleteCategory = async () => {
    const cat = pendingDelete;
    setPendingDelete(null);
    if (!cat) return;
    // Reassign any vegetables in this category back to the first default category
    await supabase.from("vegetables").update({ category: CATEGORIES[1] }).eq("category", cat);
    setExtra((prev) => {
      const next = prev.filter((c) => c !== cat);
      saveExtra(next);
      return next;
    });
    if (active === cat) onChange("All");
    if (editingTree === cat) setEditingTree(null);
    refetch();
  };

  const toggleVegInCategory = async (veg, cat, checked) => {
    await supabase
      .from("vegetables")
      .update({ category: checked ? cat : CATEGORIES[1] })
      .eq("id", veg.id);
    refetch();
  };

  const closeManage = () => {
    setManageOpen(false);
    setRenaming(null);
    setEditingTree(null);
    setNewName("");
  };

  return (
    <>
    <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar items-center max-w-full">
        {["All", ...categories].map((cat) => {
          const isActive = cat === active;
          return (
            <button
              key={cat}
              onClick={() => onChange(cat)}
              className={`text-sm px-4 py-1.5 rounded-full whitespace-nowrap border transition-colors ${
                isActive
                  ? "bg-forest dark:bg-sage border-forest dark:border-sage text-white dark:text-charcoal"
                  : "bg-cream-soft dark:bg-moss-soft border-border-light dark:border-border-dark text-espresso-muted dark:text-sage"
              }`}
            >
              {cat}
            </button>
          );
        })}

        {adminMode && (
          <button
            onClick={() => setManageOpen(true)}
            className="flex items-center gap-1.5 text-sm px-4 py-1.5 rounded-full whitespace-nowrap font-medium bg-red-600 hover:bg-red-700 text-white transition-colors shrink-0"
          >
            <Settings2 size={14} />
            Add/Edit
          </button>
        )}
      </div>

      <Modal open={manageOpen} onClose={closeManage} title="Manage categories">
        <div className="flex flex-col gap-5">
          <div>
            <label className="text-xs text-espresso-muted dark:text-sage">New category name</label>
            <div className="flex gap-2 mt-1">
              <input
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="e.g. Herbs"
                className="flex-1 px-3 py-2 rounded-lg bg-cream-soft dark:bg-moss-soft outline-none text-sm text-espresso dark:text-cream"
              />
              <button
                onClick={addCategory}
                className="px-3 py-2 rounded-lg bg-forest dark:bg-sage text-white dark:text-charcoal"
                aria-label="Add category"
              >
                <Plus size={16} />
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <h3 className="text-xs font-semibold text-espresso-muted dark:text-sage uppercase tracking-wide">
              Existing categories
            </h3>
            {categories.map((cat) => (
              <div key={cat} className="rounded-xl border border-border-light dark:border-border-dark p-3">
                <div className="flex items-center gap-2">
                  {renaming?.old === cat ? (
                    <input
                      autoFocus
                      value={renaming.value}
                      onChange={(e) => setRenaming({ old: cat, value: e.target.value })}
                      className="flex-1 px-2 py-1 rounded-lg bg-cream-soft dark:bg-moss-soft outline-none text-sm text-espresso dark:text-cream"
                    />
                  ) : (
                    <span className="flex-1 text-sm font-medium text-espresso dark:text-cream">{cat}</span>
                  )}

                  {renaming?.old === cat ? (
                    <button
                      onClick={confirmRename}
                      className="p-1.5 rounded-full bg-forest dark:bg-sage text-white dark:text-charcoal"
                      aria-label="Save name"
                    >
                      <Check size={14} />
                    </button>
                  ) : (
                    <button
                      onClick={() => setRenaming({ old: cat, value: cat })}
                      className="p-1.5 rounded-full bg-cream-soft dark:bg-moss-soft text-espresso dark:text-cream"
                      aria-label={`Rename ${cat}`}
                    >
                      <Pencil size={14} />
                    </button>
                  )}
                  <button
                    onClick={() => setPendingDelete(cat)}
                    className="p-1.5 rounded-full bg-tomato-soft dark:bg-amber-soft text-tomato dark:text-amber"
                    aria-label={`Delete ${cat}`}
                  >
                    <Trash2 size={14} />
                  </button>
                  <button
                    onClick={() => setEditingTree(editingTree === cat ? null : cat)}
                    className="text-xs px-2 py-1 rounded-full bg-cream-soft dark:bg-moss-soft text-espresso dark:text-cream"
                  >
                    {editingTree === cat ? "Hide items" : "Edit items"}
                  </button>
                </div>

                {editingTree === cat && (
                  <div className="mt-3 flex flex-col gap-1.5 max-h-48 overflow-y-auto pl-1">
                    {vegetables.map((veg) => (
                      <label key={veg.id} className="flex items-center gap-2 text-sm text-espresso dark:text-cream">
                        <input
                          type="checkbox"
                          checked={veg.category === cat}
                          onChange={(e) => toggleVegInCategory(veg, cat, e.target.checked)}
                        />
                        {veg.name}
                      </label>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        open={!!pendingDelete}
        title="Delete this category?"
        message={
          pendingDelete
            ? `"${pendingDelete}" will be removed. Any vegetables in it will move to "${CATEGORIES[1]}".`
            : ""
        }
        onConfirm={confirmDeleteCategory}
        onCancel={() => setPendingDelete(null)}
      />
    </>
  );
}
