const Task = require("../models/Task");
const User = require("../models/User");
const assignTask = async (req, res) => {
    try {
        const { title, description, assignedTo, priority, deadline } = req.body;
        if (!title || !description || !assignedTo || !deadline) {
            return res.status(400).json({
                message: "Please provide all required fields"
            });
        }
        const employee = await User.findById(assignedTo);
        if (!employee || employee.role !== "employee") {
            return res.status(404).json({
                message: "Employee not found"
            });
        }
        const task = await Task.create({
            title,
            description,
            assignedTo,
            assignedBy: req.user.id,
            priority: priority || "Medium",
            deadline
        });
        res.status(201).json({
            message: "Task assigned successfully",
            task
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
const getTasks = async (req, res) => {
    try {
        let tasks;

        if (req.user.role === "admin") {
            tasks = await Task.find()
                .populate("assignedTo", "name email")
                .populate("assignedBy", "name email");
        } else {
            tasks = await Task.find({
                assignedTo: req.user.id
            }).populate("assignedBy", "name email");
        }

        res.status(200).json({
            count: tasks.length,
            tasks
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
const updateTask = async (req, res) => {
    try {
        const task = await Task.findById(req.params.id);
        if (!task) {
            return res.status(404).json({
                message: "Task not found"
            });
        }
        const isAdmin = req.user.role === "admin";
        const isAssignedEmployee =
            task.assignedTo.toString() === req.user.id;
        if (!isAdmin && !isAssignedEmployee) {
            return res.status(403).json({
                message: "You are not authorized to update this task"
            });
        }
        const { title, description, status, priority, deadline } = req.body;
        if (!isAdmin) {
            if (!status || Object.keys(req.body).some(
                key => key !== "status"
            )) {
                return res.status(403).json({
                    message: "Employees can only update task status"
                });
            }
            if (!["Pending", "In Progress", "Completed"].includes(status)) {
                return res.status(400).json({
                    message: "Invalid task status"
                });
            }
            task.status = status;
        } else {
            if (title !== undefined) task.title = title;
            if (description !== undefined) task.description = description;
            if (status !== undefined) task.status = status;
            if (priority !== undefined) task.priority = priority;
            if (deadline !== undefined) task.deadline = deadline;
        }
        await task.save();
        res.status(200).json({
            message: "Task updated successfully",
            task
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
const deleteTask = async (req, res) => {
    try {
        const task = await Task.findById(req.params.id);
        if (!task) {
            return res.status(404).json({
                message: "Task not found"
            });
        }
        await task.deleteOne();
        res.status(200).json({
            message: "Task deleted successfully"
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
module.exports = {
    assignTask,
    getTasks,
    updateTask,
    deleteTask
};