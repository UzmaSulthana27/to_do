// app.js
import express from "express";
import path from "path";
import cors from "cors";
import dotenv from "dotenv";
import bodyParser from "body-parser";

// load env
dotenv.config();

import authRoutes from "./routes/authRoutes.js";
import taskRoutes from "./routes/taskRoutes.js";

// optional: import other routes here

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_ORIGIN || "http://localhost:5173",
  credentials: true,
}));
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// --- API routes (all under /api) ---
app.use("/api/auth", authRoutes);
app.use("/api/tasks", taskRoutes);

// --- Health check ---
app.get("/api/health", (req, res) => {
  res.json({ ok: true, env: process.env.NODE_ENV || "development" });
});

// --- Serve React production build (optional) ---
// If NODE_ENV === "production" serve frontend from ../frontend/dist
if (process.env.NODE_ENV === "production") {
  const clientBuildPath = path.join(process.cwd(), "frontend", "dist");
  app.use(express.static(clientBuildPath));

  // for any non-API route, send index.html (SPA fallback)
  app.get("*", (req, res) => {
    // make sure we don't accidentally serve index for APIs
    if (req.path.startsWith("/api/")) return res.status(404).json({ error: "API route not found" });
    res.sendFile(path.join(clientBuildPath, "index.html"));
  });
} else {
  // Development: prevent serving old views; optionally show simple message at root
  app.get("/", (req, res) => {
    res.send(
      "<h3>Backend API running. Frontend is expected to run separately (Vite).<br/>" +
      "Visit your frontend dev server (http://localhost:5173) or set NODE_ENV=production to serve the built frontend.</h3>"
    );
  });
}

// Error handler (simple)
app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ error: err.message || "Server error" });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT} (NODE_ENV=${process.env.NODE_ENV || "development"})`);
});
