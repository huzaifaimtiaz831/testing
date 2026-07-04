import React from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";

export default function Modal({ open, onClose, title, children }) {
  if (!open) return null;

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-center justify-center px-4">
      <div onClick={onClose} className="absolute inset-0 bg-black/50" />
      <div className="relative w-full max-w-md max-h-[85vh] overflow-y-auto bg-white dark:bg-moss rounded-2xl p-6 border border-border-light dark:border-border-dark shadow-xl">
        <button
          onClick={onClose}
          aria-label="Close"
          className="absolute top-4 right-4 p-1.5 rounded-full bg-cream-soft dark:bg-moss-soft"
        >
          <X size={18} className="text-espresso dark:text-cream" />
        </button>
        <h2 className="font-display text-lg font-semibold mb-4 pr-8 text-espresso dark:text-cream">
          {title}
        </h2>
        {children}
      </div>
    </div>,
    document.body
  );
}
