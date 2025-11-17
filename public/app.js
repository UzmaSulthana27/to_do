/* ---------------------------------------------------------
   Task Manager Frontend Script
   Tailwind CDN compatible version
----------------------------------------------------------*/

const API = "/api/tasks";

// Get token
function getToken() {
  return localStorage.getItem("token");
}

// Auth headers
function authHeaders() {
  const token = getToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

// show error
function showError(msg) {
  alert(msg);
}

// Redirect if not logged-in
if (!getToken()) {
  if (!location.pathname.includes("/login") && !location.pathname.includes("/signup")) {
    window.location.href = "/login.html";
  }
}

// Decode JWT
function parseJwt(token) {
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    return payload;
  } catch {
    return null;
  }
}

// Set username in header
const userNameEl = document.getElementById("userName");
const logoutBtn = document.getElementById("logoutBtn");

if (userNameEl && logoutBtn) {
  const token = getToken();
  const p = parseJwt(token);
  userNameEl.textContent = p ? `User #${p.id}` : "";

  logoutBtn.addEventListener("click", () => {
    localStorage.removeItem("token");
    window.location.href = "/login.html";
  });
}

// General API fetch helper
async function apiFetch(url, opts = {}) {
  opts.headers = Object.assign(
    {},
    opts.headers || {},
    authHeaders(),
    { "Content-Type": "application/json" }
  );

  const res = await fetch(url, opts);

  if (res.status === 401) {
    localStorage.removeItem("token");
    window.location.href = "/login.html";
    return;
  }

  return res.json();
}

// UI elements
const taskListEl = document.getElementById("taskList");
const taskForm = document.getElementById("taskForm");

// Load tasks with filters
async function loadTasks() {
  const category = document.getElementById("filterCategory").value;
  const priority = document.getElementById("filterPriority").value;
  const status = document.getElementById("filterStatus").value;
  const sortBy = document.getElementById("sortBy").value;

  const q = new URLSearchParams();
  if (category) q.append("category", category);
  if (priority) q.append("priority", priority);
  if (status) q.append("status", status);
  if (sortBy) q.append("sortBy", sortBy);

  const tasks = await apiFetch(`${API}?${q.toString()}`, { method: "GET" });

  if (!Array.isArray(tasks)) {
    showError(tasks.error || "Failed to load tasks");
    return;
  }

  renderTasks(tasks);
  populateCategories(tasks);
}

// Populate category dropdown dynamically
function populateCategories(tasks) {
  const sel = document.getElementById("filterCategory");
  if (!sel) return;

  const categories = new Set(tasks.map(t => t.category || "General"));
  const current = sel.value;

  sel.innerHTML = `<option value="">All categories</option>`;

  categories.forEach(c => {
    const opt = document.createElement("option");
    opt.value = c;
    opt.textContent = c;
    sel.appendChild(opt);
  });

  if (current) sel.value = current;
}

// Render tasks on screen with Tailwind styles
function renderTasks(tasks) {
  taskListEl.innerHTML = "";

  if (!tasks.length) {
    taskListEl.innerHTML = `
      <div class="bg-white p-4 rounded shadow text-center text-gray-500">
        No tasks found
      </div>`;
    return;
  }

  tasks.forEach(t => {
    const li = document.createElement("li");
    li.className = "bg-white p-4 rounded shadow flex justify-between items-start";

    li.innerHTML = `
      <div class="flex items-start gap-3">
        <input 
          type="checkbox" 
          class="w-4 h-4 mt-1 accent-green-600"
          ${t.is_done ? "checked" : ""} 
        />

        <div>
          <div class="font-semibold text-lg">${escapeHtml(t.title)}</div>
          <div class="text-gray-600 text-sm">${escapeHtml(t.description || "")}</div>

          <div class="text-xs text-gray-500 mt-1">
            Category: ${escapeHtml(t.category || "General")} • 
            Priority: <span class="font-medium">${t.priority}</span> • 
            Due: ${t.due_date || "-"}
          </div>
        </div>
      </div>

      <div class="flex gap-2">
        <button class="edit bg-yellow-400 text-black px-3 py-1 rounded hover:bg-yellow-500" >
          Edit
        </button>

        <button class="delete bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600">
          Delete
        </button>
      </div>
    `;

    // Toggle completion
    li.querySelector("input[type=checkbox]").addEventListener("change", async (e) => {
      await apiFetch(`${API}/${t.id}`, {
        method: "PUT",
        body: JSON.stringify({ is_done: e.target.checked })
      });
      loadTasks();
    });

    // Delete
    li.querySelector(".delete").addEventListener("click", async () => {
      if (confirm("Delete task?")) {
        await apiFetch(`${API}/${t.id}`, { method: "DELETE" });
        loadTasks();
      }
    });

    // Edit
    li.querySelector(".edit").addEventListener("click", async () => {
      const newTitle = prompt("Title", t.title);
      if (newTitle === null) return;

      const newDesc = prompt("Description", t.description || "");
      const newCategory = prompt("Category", t.category || "General");
      const newPriority = prompt("Priority (High/Medium/Low)", t.priority || "Medium");
      const newDue = prompt("Due date (YYYY-MM-DD)", t.due_date || "");

      await apiFetch(`${API}/${t.id}`, {
        method: "PUT",
        body: JSON.stringify({
          title: newTitle,
          description: newDesc,
          category: newCategory,
          priority: newPriority,
          due_date: newDue || null
        })
      });

      loadTasks();
    });

    taskListEl.appendChild(li);
  });
}

// Escape HTML to avoid XSS
function escapeHtml(s) {
  return String(s || "").replace(/[&<>"']/g, m =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m])
  );
}

// Add new task
if (taskForm) {
  taskForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const title = document.getElementById("title").value.trim();
    const description = document.getElementById("description").value.trim();
    const category = document.getElementById("category").value.trim() || "General";
    const priority = document.getElementById("priority").value;
    const due_date = document.getElementById("due_date").value || null;

    if (!title) return alert("Title required");

    await apiFetch(API, {
      method: "POST",
      body: JSON.stringify({ title, description, category, priority, due_date })
    });

    taskForm.reset();
    loadTasks();
  });

  document.getElementById("applyFilters").addEventListener("click", (e) => {
    e.preventDefault();
    loadTasks();
  });

  loadTasks();
}
