// src/components/TaskCard.jsx
import React, { useEffect, useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import confetti from "canvas-confetti";

/**
 Props:
  - task: { id, title, description, due_date, priority, is_done, category, ... }
  - onToggle(id, done)
  - onEdit(task)
  - onDelete(id)
 Behavior:
  - Responsive layout (stacked on mobile, row on sm+)
  - Checkbox click shows popup + confetti + undo; checkbox does NOT remain checked
  - Entry/exit + completion animations via framer-motion
*/

export default function TaskCard({ task, onToggle, onEdit, onDelete }) {
  const [checked, setChecked] = useState(Boolean(task.is_done)); // mirrors server state
  const [isCompleting, setIsCompleting] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const completionTimeoutRef = useRef(null);

  useEffect(() => setChecked(Boolean(task.is_done)), [task.is_done]);

  const priorityBorder = {
    High: "border-l-4 border-red-400",
    Medium: "border-l-4 border-amber-400",
    Low: "border-l-4 border-green-400"
  }[task.priority] || "border-l-4 border-amber-400";

  const badgeClass = {
    High: "bg-red-500",
    Medium: "bg-amber-500",
    Low: "bg-green-500"
  }[task.priority] || "bg-amber-500";

  function fireConfetti() {
    try {
      confetti({ particleCount: 40, spread: 60, origin: { y: 0.4 } });
      confetti({ particleCount: 30, spread: 100, origin: { x: 0.5, y: 0.2 } });
    } catch (err) {}
  }

  function handleCheck(e) {
    const newVal = e.target.checked;

    // If already done and unchecking -> immediate server call
    if (task.is_done && !newVal) {
      setChecked(false);
      onToggle(task.id, false);
      return;
    }

    // If attempting to mark done -> don't keep checkbox checked locally.
    if (newVal === true) {
      setShowToast(true);
      setIsCompleting(true);
      fireConfetti();
      // schedule server update (allows animation & undo)
      completionTimeoutRef.current = setTimeout(() => {
        completionTimeoutRef.current = null;
        setShowToast(false);
        onToggle(task.id, true); // parent will likely remove this item
      }, 700);

      // keep checkbox visually unchecked
      setChecked(false);
    }
  }

  function handleUndo() {
    if (completionTimeoutRef.current) {
      clearTimeout(completionTimeoutRef.current);
      completionTimeoutRef.current = null;
    }
    setShowToast(false);
    setIsCompleting(false);
    setChecked(Boolean(task.is_done));
  }

  useEffect(() => {
    return () => {
      if (completionTimeoutRef.current) {
        clearTimeout(completionTimeoutRef.current);
        completionTimeoutRef.current = null;
      }
    };
  }, []);

  return (
    <AnimatePresence>
      <motion.li
        layout
        initial={{ opacity: 0, y: 10, scale: 0.995 }}
        animate={isCompleting ? { opacity: 0, scale: 0.94, x: 40 } : { opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -12, scale: 0.98 }}
        transition={{ type: "spring", stiffness: 300, damping: 26, duration: 0.36 }}
        className={`bg-white p-4 rounded-lg shadow flex flex-col sm:flex-row justify-between gap-4 relative ${priorityBorder}`}
      >
        {/* Left: checkbox + content */}
        <div className="flex gap-3 items-start w-full">
          <input
            type="checkbox"
            checked={checked}
            onChange={handleCheck}
            disabled={Boolean(completionTimeoutRef.current) || isCompleting}
            className="w-6 h-6 mt-1 sm:mt-0 text-indigo-600 focus:ring-indigo-500"
            aria-label={checked ? `Mark ${task.title} as pending` : `Mark ${task.title} as completed`}
          />

          <div className="min-w-0 flex-1">
            <h3 className={`text-sm sm:text-base font-semibold ${checked ? "line-through text-gray-400" : "text-slate-800"} truncate`}>
              {task.title}
            </h3>

            {task.description ? (
              <p className={`text-xs sm:text-sm mt-1 ${checked ? "text-gray-400" : "text-slate-500"} line-clamp-2`}>
                {task.description}
              </p>
            ) : null}

            <div className="flex flex-wrap items-center gap-2 mt-2 text-xs text-slate-500">
              <span className={`px-2 py-0.5 rounded text-white text-xs ${badgeClass}`}>{task.priority}</span>
              <span>{task.category || "-"}</span>
              <span>{task.due_date || "-"}</span>
            </div>
          </div>
        </div>

        {/* Right: actions */}
        <div className="flex flex-col sm:items-end gap-2 mt-3 sm:mt-0">
          <div className="flex gap-2">
            <button
              onClick={() => onEdit(task)}
              className="w-full sm:w-auto text-xs px-3 py-2 rounded bg-indigo-500 text-white hover:bg-indigo-600 transition"
            >
              Edit
            </button>

            <motion.button
              onClick={() => { if (confirm("Delete this task?")) onDelete(task.id); }}
              whileTap={{ scale: 0.96 }}
              className="w-full sm:w-auto text-xs px-3 py-2 rounded bg-red-600 text-white hover:bg-red-700 transition"
            >
              Delete
            </motion.button>
          </div>
        </div>

        {/* Toast with Undo */}
        <div className="absolute -top-8 right-2 z-20">
          <AnimatePresence>
            {showToast && (
              <motion.div
                initial={{ opacity: 0, y: -6, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -6, scale: 0.98 }}
                transition={{ duration: 0.18 }}
                className="flex items-center gap-3 bg-green-600 text-white text-xs rounded px-3 py-1 shadow"
              >
                <span>Task completed</span>
                <button onClick={handleUndo} className="underline text-white text-xs">Undo</button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.li>
    </AnimatePresence>
  );
}
