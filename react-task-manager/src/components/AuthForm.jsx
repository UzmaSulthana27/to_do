// src/components/AuthForm.jsx
import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { post } from "../api";
import { useAuth } from "../context/AuthContext";

/* Shared small components */
function Spinner({ size = 16 }) {
  return (
    <svg className="animate-spin" width={size} height={size} viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" strokeOpacity="0.25" />
      <path d="M22 12a10 10 0 00-10-10" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

function EmailInput({ value, onChange }) {
  return (
    <motion.input
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full p-2 border rounded focus:ring-2 focus:ring-indigo-300"
      type="email"
      placeholder="Email"
      value={value}
      onChange={e => onChange(e.target.value)}
      required
    />
  );
}

function PasswordInput({ value, onChange }) {
  const [visible, setVisible] = useState(false);
  return (
    <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="relative">
      <input
        type={visible ? "text" : "password"}
        className="w-full p-2 border rounded pr-10 focus:ring-2 focus:ring-indigo-300"
        placeholder="Password"
        value={value}
        onChange={e => onChange(e.target.value)}
        required
      />
      <button type="button" onClick={() => setVisible(v => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-indigo-500 text-sm">
        {visible ? "Hide" : "Show"}
      </button>
    </motion.div>
  );
}

function AuthCard({ title, children }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 8 }}
      transition={{ duration: 0.36 }}
      className="bg-white p-5 sm:p-6 rounded-2xl shadow-lg max-w-md w-full mx-4 sm:mx-auto border border-indigo-100"
    >
      <h2 className="text-2xl font-semibold text-indigo-700 mb-1">{title}</h2>
      <p className="text-sm text-indigo-400 mb-4">Manage your tasks</p>
      {children}
    </motion.div>
  );
}

export function Login({ onSwitch }) {
  const { saveToken } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPass] = useState("");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  async function login(e) {
    e.preventDefault();
    setErr("");
    if (!email.trim() || !password) return setErr("All fields required.");

    setLoading(true);
    try {
      const res = await post("/api/auth/login", { email: email.trim(), password });
      if (res.token) saveToken(res.token);
      else setErr(res.error || "Login failed");
    } catch (err) {
      setErr(err?.message || "Network error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthCard title="Welcome Back">
      <form onSubmit={login} className="space-y-4" aria-describedby="login-error">
        <EmailInput value={email} onChange={setEmail} />
        <PasswordInput value={password} onChange={setPass} />

        <motion.button
          type="submit"
          disabled={loading}
          className="w-full py-3 text-white rounded-lg flex justify-center items-center gap-2"
          style={{ background: "linear-gradient(90deg,#4f46e5,#6366f1)" }}
          whileHover={{ scale: loading ? 1 : 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          {loading && <Spinner size={16} />}
          <span>{loading ? "Signing in..." : "Login"}</span>
        </motion.button>
      </form>

      <AnimatePresence>
        {err && (
          <motion.p initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} className="text-red-500 mt-3 text-sm" aria-live="polite">
            {err}
          </motion.p>
        )}
      </AnimatePresence>

      <div className="mt-4 text-sm text-indigo-600 flex justify-center gap-1">
        <span>No account?</span>
        <motion.button onClick={onSwitch} whileHover={{ scale: 1.03 }} className="font-medium text-indigo-700">Sign up</motion.button>
      </div>
    </AuthCard>
  );
}

export function Signup({ onSwitch }) {
  const { saveToken } = useAuth();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  async function signup(e) {
    e.preventDefault();
    setErr("");
    if (!form.name.trim() || !form.email.trim() || !form.password) return setErr("All fields required.");

    setLoading(true);
    try {
      const res = await post("/api/auth/signup", { name: form.name.trim(), email: form.email.trim(), password: form.password });
      if (res.token) saveToken(res.token);
      else setErr(res.error || "Signup failed");
    } catch (err) {
      setErr(err?.message || "Network error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthCard title="Create Account">
      <form onSubmit={signup} className="space-y-4" aria-describedby="signup-error">
        <motion.input initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="w-full p-2 border rounded focus:ring-2 focus:ring-indigo-300" placeholder="Full Name" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required />

        <EmailInput value={form.email} onChange={val => setForm(f => ({ ...f, email: val }))} />

        <PasswordInput value={form.password} onChange={val => setForm(f => ({ ...f, password: val }))} />

        <motion.button type="submit" disabled={loading} className="w-full py-3 text-white rounded-lg flex justify-center items-center gap-2" style={{ background: "linear-gradient(90deg,#4f46e5,#6366f1)" }} whileHover={{ scale: loading ? 1 : 1.02 }} whileTap={{ scale: 0.98 }}>
          {loading && <Spinner size={16} />}
          <span>{loading ? "Creating..." : "Create Account"}</span>
        </motion.button>
      </form>

      <AnimatePresence>
        {err && (
          <motion.p initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} className="text-red-500 mt-3 text-sm" aria-live="polite">
            {err}
          </motion.p>
        )}
      </AnimatePresence>

      <div className="mt-4 text-sm text-indigo-600 flex justify-center gap-1">
        <span>Already registered?</span>
        <motion.button onClick={onSwitch} whileHover={{ scale: 1.03 }} className="font-medium text-indigo-700">Login</motion.button>
      </div>
    </AuthCard>
  );
}
