import express from "express";
import {
  listTasks,
  getTask,
  addTask,
  updateTask,
  removeTask
} from "../controllers/taskController.js";
import { requireAuth } from "../middlewares/authMiddleware.js";

const router = express.Router();

router.use(requireAuth); // protect all task routes

router.get("/", listTasks);
router.get("/:id", getTask);
router.post("/", addTask);
router.put("/:id", updateTask);
router.delete("/:id", removeTask);

export default router;