// src/pages/Dashboard.jsx
import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "../context/AuthContext";
import { get, post, put, del } from "../api";
import TaskCard from "../components/TaskCard";
import Modal from "../components/Modal";

const listVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.07, delayChildren: 0.05 } }
};
const itemVariants = {
  hidden: { opacity: 0, y: 8 },
  visible: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -10 }
};

export default function Dashboard() {
  const { token, logout } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    title: "",
    description: "",
    due_date: "",
    priority: "Medium",
    category: ""
  });

  const [filters, setFilters] = useState({
    priority: "",
    status: "",
    sortBy: ""
  });

  const [editingTask, setEditingTask] = useState(null);
  const [isEditOpen, setIsEditOpen] = useState(false);

  async function load() {
    setLoading(true);
    try {
      const q = new URLSearchParams();
      if (filters.priority) q.append("priority", filters.priority);
      if (filters.status) q.append("status", filters.status);
      if (filters.sortBy) q.append("sortBy", filters.sortBy);

      const res = await get("/api/tasks?" + q.toString(), token);
      setTasks(Array.isArray(res) ? res : res || []);
    } catch (err) {
      console.error("Load tasks error:", err);
      setTasks([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (token) load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  async function handleSubmit(e) {
    e?.preventDefault();
    if (!form.title?.trim()) return alert("Title required");
    await post("/api/tasks", form, token);
    setForm({ title: "", description: "", due_date: "", priority: "Medium", category: "" });
    load();
  }

  async function toggle(id, done) {
    try {
      await put(`/api/tasks/${id}`, { is_done: done }, token);
      load();
    } catch (err) {
      console.error("Toggle error:", err);
    }
  }

  async function remove(id) {
    if (!confirm("Delete this task?")) return;
    await del(`/api/tasks/${id}`, token);
    load();
  }

  function openEdit(task) {
    setEditingTask({ ...task });
    setIsEditOpen(true);
  }

  async function submitEdit(updated) {
    await put(`/api/tasks/${updated.id}`, updated, token);
    setIsEditOpen(false);
    setEditingTask(null);
    load();
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-purple-50">
      <motion.header
        className="bg-indigo-600 shadow p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 text-white"
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
      >
        <div className="flex items-center gap-3 w-full sm:w-auto justify-between">
          <motion.h1 className="text-xl font-bold" layout>Task Manager</motion.h1>
          <div className="sm:hidden" />
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end">
          <motion.button
            onClick={logout}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.98 }}
            className="px-3 py-2 bg-red-500 hover:bg-red-600 text-white rounded w-full sm:w-auto"
            aria-label="Logout"
          >
            Logout
          </motion.button>
        </div>
      </motion.header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 p-6">
        {/* Create Task */}
        <motion.section
          className="bg-white/90 backdrop-blur-sm p-4 sm:p-5 rounded-xl shadow-md border border-indigo-100"
          initial={{ opacity: 0, y: 8, scale: 0.995 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.45 }}
        >
          <h2 className="text-lg font-semibold text-indigo-700 mb-3">Create New Task</h2>

          <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              value={form.title}
              onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
              placeholder="Title"
              className="p-2 border rounded col-span-1 sm:col-span-2 focus:ring-2 focus:ring-indigo-300"
              required
            />
            <textarea
              value={form.description}
              onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
              placeholder="Description"
              className="p-2 border rounded col-span-1 sm:col-span-2 focus:ring-2 focus:ring-indigo-300"
            />
            <input
              type="date"
              value={form.due_date}
              onChange={e => setForm(f => ({ ...f, due_date: e.target.value }))}
              className="p-2 border rounded focus:ring-2 focus:ring-indigo-300"
            />
            <select
              value={form.priority}
              onChange={e => setForm(f => ({ ...f, priority: e.target.value }))}
              className="p-2 border rounded focus:ring-2 focus:ring-indigo-300"
            >
              <option>High</option>
              <option>Medium</option>
              <option>Low</option>
            </select>

            <input
              value={form.category}
              onChange={e => setForm(f => ({ ...f, category: e.target.value }))}
              placeholder="Category (Work / Personal / Study)"
              className="p-2 border rounded focus:ring-2 focus:ring-indigo-300"
            />

            <button className="bg-indigo-600 hover:bg-indigo-700 text-white p-3 sm:p-2 rounded transition col-span-1 sm:col-span-2 w-full">
              Add Task
            </button>
          </form>
        </motion.section>

        {/* Filters */}
        <motion.section
          className="mt-5 flex gap-3 items-center flex-wrap"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
        >
          <select
            value={filters.priority}
            onChange={e => setFilters(f => ({ ...f, priority: e.target.value }))}
            className="p-2 border rounded bg-white shadow-sm text-indigo-700"
          >
            <option value="">All Priorities</option>
            <option>High</option>
            <option>Medium</option>
            <option>Low</option>
          </select>

          <select
            value={filters.status}
            onChange={e => setFilters(f => ({ ...f, status: e.target.value }))}
            className="p-2 border rounded bg-white shadow-sm text-indigo-700"
          >
            <option value="">All Status</option>
            <option value="pending">Pending</option>
            <option value="done">Completed</option>
          </select>

          <select
            value={filters.sortBy}
            onChange={e => setFilters(f => ({ ...f, sortBy: e.target.value }))}
            className="p-2 border rounded bg-white shadow-sm text-indigo-700"
          >
            <option value="">Newest</option>
            <option value="due_asc">Due ↑</option>
            <option value="due_desc">Due ↓</option>
            <option value="priority">Priority</option>
          </select>

          <motion.button
            onClick={load}
            className="px-3 py-2 bg-indigo-200 hover:bg-indigo-300 rounded transition"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.98 }}
          >
            Apply
          </motion.button>
        </motion.section>

        {/* Task list */}
        <div className="mt-6">
          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map(n => (
                <div key={n} className="bg-white p-4 rounded-lg shadow animate-pulse">
                  <div className="h-4 bg-slate-200 rounded w-3/4 mb-2"></div>
                  <div className="h-3 bg-slate-200 rounded w-5/6 mb-2"></div>
                  <div className="h-3 bg-slate-200 rounded w-1/2"></div>
                </div>
              ))}
            </div>
          ) : (
            <motion.ul
              className="space-y-3"
              variants={listVariants}
              initial="hidden"
              animate="visible"
            >
              <AnimatePresence>
                {tasks.length === 0 && <motion.li className="text-gray-600">No tasks found</motion.li>}

                {tasks.map(t => (
                  <motion.li key={t.id} variants={itemVariants} initial="hidden" animate="visible" exit="exit" layout>
                    <TaskCard
                      task={t}
                      onToggle={toggle}
                      onEdit={openEdit}
                      onDelete={remove}
                    />
                  </motion.li>
                ))}
              </AnimatePresence>
            </motion.ul>
          )}
        </div>
      </main>

      {/* Edit modal */}
      <Modal open={isEditOpen} title="Edit Task" onClose={() => { setIsEditOpen(false); setEditingTask(null); }}>
        {editingTask && (
          <EditForm
            task={editingTask}
            onCancel={() => { setIsEditOpen(false); setEditingTask(null); }}
            onSubmit={submitEdit}
          />
        )}
      </Modal>
    </div>
  );
}

/* EditForm located inside same file for convenience */
function EditForm({ task, onSubmit, onCancel }) {
  const [state, setState] = useState({ ...task });

  useEffect(() => setState({ ...task }), [task]);

  function handleChange(e) {
    const { name, value } = e.target;
    setState(s => ({ ...s, [name]: value }));
  }

  return (
    <motion.form onSubmit={(e) => { e.preventDefault(); onSubmit(state); }} className="space-y-3" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.28 }}>
      <input name="title" value={state.title} onChange={handleChange} className="w-full p-2 border rounded focus:ring-2 focus:ring-indigo-300" required />
      <textarea name="description" value={state.description || ""} onChange={handleChange} className="w-full p-2 border rounded focus:ring-2 focus:ring-indigo-300" />
      <div className="flex flex-col sm:flex-row gap-2">
        <input type="date" name="due_date" value={state.due_date || ""} onChange={handleChange} className="p-2 border rounded focus:ring-2 focus:ring-indigo-300 flex-1" />
        <select name="priority" value={state.priority || "Medium"} onChange={handleChange} className="p-2 border rounded focus:ring-2 focus:ring-indigo-300">
          <option>High</option>
          <option>Medium</option>
          <option>Low</option>
        </select>
        <input name="category" value={state.category || ""} onChange={handleChange} placeholder="Category" className="p-2 border rounded focus:ring-2 focus:ring-indigo-300" />
      </div>
      <div className="flex gap-2">
        <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} className="bg-indigo-600 text-white px-3 py-2 rounded hover:bg-indigo-700 transition">Save</motion.button>
        <motion.button type="button" onClick={onCancel} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} className="px-3 py-2 rounded border hover:bg-gray-100 transition">Cancel</motion.button>
      </div>
    </motion.form>
  );
}
