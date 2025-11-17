import db from "../config/db.js";

export async function createTask(user_id, task) {
  const { title, description, category = "General", priority = "Medium", due_date } = task;
  const [res] = await db.query(
    `INSERT INTO tasks (user_id, title, description, category, priority, due_date)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [user_id, title, description, category, priority, due_date || null]
  );
  return res.insertId;
}

export async function getTasksByUser(user_id, filters = {}) {
  // filters: { category, priority, status, sortBy }
  let sql = "SELECT * FROM tasks WHERE user_id = ?";
  const params = [user_id];

  if (filters.category) {
    sql += " AND category = ?";
    params.push(filters.category);
  }
  if (filters.priority) {
    sql += " AND priority = ?";
    params.push(filters.priority);
  }
  if (filters.status === "done") {
    sql += " AND is_done = 1";
  } else if (filters.status === "pending") {
    sql += " AND is_done = 0";
  }

  // Sorting
  if (filters.sortBy === "due_asc") {
    sql += " ORDER BY due_date IS NULL, due_date ASC";
  } else if (filters.sortBy === "due_desc") {
    sql += " ORDER BY due_date IS NULL, due_date DESC";
  } else if (filters.sortBy === "priority") {
    // High first, Medium, Low
    sql += ` ORDER BY 
      CASE priority WHEN 'High' THEN 1 WHEN 'Medium' THEN 2 WHEN 'Low' THEN 3 ELSE 4 END`;
  } else {
    sql += " ORDER BY created_at DESC";
  }

  const [rows] = await db.query(sql, params);
  return rows;
}

export async function getTaskById(user_id, id) {
  const [rows] = await db.query("SELECT * FROM tasks WHERE id = ? AND user_id = ?", [id, user_id]);
  return rows[0];
}

export async function updateTask(user_id, id, fields) {
  const sets = [];
  const params = [];

  if (fields.title !== undefined) { sets.push("title = ?"); params.push(fields.title); }
  if (fields.description !== undefined) { sets.push("description = ?"); params.push(fields.description); }
  if (fields.category !== undefined) { sets.push("category = ?"); params.push(fields.category); }
  if (fields.priority !== undefined) { sets.push("priority = ?"); params.push(fields.priority); }
  if (fields.due_date !== undefined) { sets.push("due_date = ?"); params.push(fields.due_date || null); }
  if (fields.is_done !== undefined) { sets.push("is_done = ?"); params.push(fields.is_done ? 1 : 0); }

  if (sets.length === 0) return 0;

  const sql = `UPDATE tasks SET ${sets.join(", ")} WHERE id = ? AND user_id = ?`;
  params.push(id, user_id);
  const [res] = await db.query(sql, params);
  return res.affectedRows;
}

export async function deleteTask(user_id, id) {
  const [res] = await db.query("DELETE FROM tasks WHERE id = ? AND user_id = ?", [id, user_id]);
  return res.affectedRows;
}
