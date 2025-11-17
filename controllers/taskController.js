import * as Task from "../models/taskModel.js";

export async function listTasks(req, res) {
  try {
    const user_id = req.user.id;
    const filters = {
      category: req.query.category,
      priority: req.query.priority,
      status: req.query.status, // "done" or "pending"
      sortBy: req.query.sortBy // 'due_asc','due_desc','priority'
    };
    const tasks = await Task.getTasksByUser(user_id, filters);
    res.json(tasks);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
}

export async function getTask(req, res) {
  try {
    const user_id = req.user.id;
    const id = req.params.id;
    const task = await Task.getTaskById(user_id, id);
    if (!task) return res.status(404).json({ error: "Not found" });
    res.json(task);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
}

export async function addTask(req, res) {
  try {
    const user_id = req.user.id;
    const { title, description, category, priority, due_date } = req.body;
    if (!title) return res.status(400).json({ error: "Title required" });
    const id = await Task.createTask(user_id, { title, description, category, priority, due_date });
    res.json({ id });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
}

export async function updateTask(req, res) {
  try {
    const user_id = req.user.id;
    const id = req.params.id;
    const fields = req.body; // title, description, category, priority, due_date, is_done
    const affected = await Task.updateTask(user_id, id, fields);
    if (!affected) return res.status(404).json({ error: "Not found or no change" });
    res.json({ message: "Updated" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
}

export async function removeTask(req, res) {
  try {
    const user_id = req.user.id;
    const id = req.params.id;
    const affected = await Task.deleteTask(user_id, id);
    if (!affected) return res.status(404).json({ error: "Not found" });
    res.json({ message: "Deleted" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
}