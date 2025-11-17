// src/components/Modal.jsx
import React, { useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";

/**
 Props:
  - open: boolean
  - title: string
  - children: node
  - onClose: fn
  - size: "sm" | "md" | "lg" | "full"
*/

export default function Modal({ open, title, children, onClose, size = "md" }) {
  const previouslyFocused = useRef(null);
  const panelRef = useRef(null);

  // sizes -> responsive: on very small screens use almost-full width
  const sizes = {
    sm: "max-w-sm",
    md: "max-w-xl",
    lg: "max-w-3xl",
    full: "w-full max-w-6xl"
  };
  const sizeClass = sizes[size] || sizes.md;

  // close on ESC (kept) and handle Tab trap
  useEffect(() => {
    function onKey(e) {
      if (e.key === "Escape") {
        onClose?.();
      } else if (e.key === "Tab" && panelRef.current) {
        // focus trap
        const focusable = panelRef.current.querySelectorAll(
          'a[href], area[href], input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), button:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (focusable.length === 0) {
          e.preventDefault();
          return;
        }
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        }
      }
    }
    if (open) window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  // manage focus & body scroll lock
  useEffect(() => {
    if (!open) return;

    // save previously focused element
    previouslyFocused.current = document.activeElement;

    // lock scroll
    const originalOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";

    // focus first focusable element inside modal (or panel itself)
    requestAnimationFrame(() => {
      if (!panelRef.current) return;
      const focusable = panelRef.current.querySelectorAll(
        'a[href], area[href], input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), button:not([disabled]), [tabindex]:not([tabindex="-1"])'
      );
      if (focusable.length) focusable[0].focus();
      else panelRef.current.focus();
    });

    return () => {
      // restore scroll
      document.documentElement.style.overflow = originalOverflow || "";
      // restore focus
      try {
        previouslyFocused.current?.focus?.();
      } catch (err) {}
    };
  }, [open]);

  // don't render anything when closed (AnimatePresence will handle mount/unmount)
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
          initial="hidden"
          animate="visible"
          exit="hidden"
          variants={{
            hidden: { opacity: 0 },
            visible: { opacity: 1 }
          }}
        >
          {/* Backdrop */}
          <motion.div
            className="absolute inset-0 bg-black/50"
            onClick={onClose}
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />

          {/* Panel */}
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={title || "Dialog"}
            ref={panelRef}
            tabIndex={-1}
            className={`relative z-10 w-full ${sizeClass} mx-auto`}
            initial={{ opacity: 0, y: 12, scale: 0.995 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.995 }}
            transition={{ duration: 0.28, ease: "easeOut" }}
          >
            <div className="bg-white rounded-lg shadow-lg overflow-hidden ring-1 ring-black/5">
              <div className="flex items-center justify-between px-4 py-3 border-b">
                <div className="flex-1 min-w-0">
                  <h3 className="text-lg font-semibold text-indigo-700">{title}</h3>
                </div>

                <div className="ml-3 flex items-center gap-2">
                  <button
                    onClick={onClose}
                    aria-label="Close"
                    className="inline-flex items-center justify-center rounded p-2 text-indigo-600 hover:bg-indigo-50 focus:outline-none focus:ring-2 focus:ring-indigo-300"
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
                      <path d="M6 18L18 6M6 6l12 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </button>
                </div>
              </div>

              <div className="p-4">
                {children}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
