const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const {
    assignTask,
    getTasks,
    updateTask,
    deleteTask
} = require("../controllers/taskController");
const adminOnly = (req, res, next) => {
    if (req.user.role !== "admin") {
        return res.status(403).json({
            message: "Only administrators can perform this action"
        });
    }
    next();
};
// Assign task
router.post("/", authMiddleware, adminOnly, assignTask);
// View tasks
router.get("/", authMiddleware, getTasks);
// Update task
router.put("/:id", authMiddleware, updateTask);
// Delete task
router.delete("/:id", authMiddleware, adminOnly, deleteTask);
module.exports = router;