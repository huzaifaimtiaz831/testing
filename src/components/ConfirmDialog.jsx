import React from "react";
import { createPortal } from "react-dom";
import { AlertTriangle } from "lucide-react";

export default function ConfirmDialog({ open, title, message, onConfirm, onCancel, confirmLabel = "Remove" }) {
  if (!open) return null;

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-center justify-center px-4">
      <div onClick={onCancel} className="absolute inset-0 bg-black/50" />
      <div className="relative w-full max-w-sm bg-white dark:bg-moss rounded-2xl p-6 border border-border-light dark:border-border-dark shadow-xl">
        <div className="flex items-center gap-2 mb-3">
          <AlertTriangle size={20} className="text-tomato dark:text-amber" />
          <h2 className="font-display text-lg font-semibold text-espresso dark:text-cream">{title}</h2>
        </div>
        <p className="text-sm text-espresso-muted dark:text-sage mb-5">{message}</p>
        <div className="flex gap-3">
          <button
            onClick={onCancel}
            className="flex-1 py-2 rounded-full text-sm font-medium bg-cream-soft dark:bg-moss-soft text-espresso dark:text-cream"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="flex-1 py-2 rounded-full text-sm font-medium bg-tomato dark:bg-amber text-white"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}