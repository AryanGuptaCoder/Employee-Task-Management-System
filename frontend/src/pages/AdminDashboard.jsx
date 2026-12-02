
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";

function AdminDashboard() {
    const navigate = useNavigate();

    const [tasks, setTasks] = useState([]);
    const [employees, setEmployees] = useState([]);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    const [form, setForm] = useState({
        title: "",
        description: "",
        assignedTo: "",
        priority: "Medium",
        deadline: ""
    });

    const fetchTasks = async () => {
        try {
            const response = await API.get("/tasks");
            const data = response.data;

            setTasks(Array.isArray(data) ? data : data.tasks || []);
        } catch (err) {
            setError(err.response?.data?.message || "Unable to load tasks.");
        }
    };

    useEffect(() => {
    let cancelled = false;

    API.get("/auth/employees")
        .then((response) => {
            if (!cancelled) {
                setEmployees(response.data);
            }
        })
        .catch((err) => {
            if (!cancelled) {
                setError(
                    err.response?.data?.message ||
                    "Unable to load employees."
                );
            }
        });

    return () => {
        cancelled = true;
    };
}, []);

    useEffect(() => {
    let cancelled = false;

    API.get("/tasks")
        .then((response) => {
            if (cancelled) return;

            const data = response.data;
            setTasks(Array.isArray(data) ? data : data.tasks || []);
        })
        .catch((err) => {
            if (!cancelled) {
                setError(
                    err.response?.data?.message || "Unable to load tasks."
                );
            }
        });

    return () => {
        cancelled = true;
    };
}, []);

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    const handleAssignTask = async (e) => {
        e.preventDefault();
        setError("");
        setMessage("");

        try {
            await API.post("/tasks", form);

            setMessage("Task assigned successfully!");

            setForm({
                title: "",
                description: "",
                assignedTo: "",
                priority: "Medium",
                deadline: ""
            });

            fetchTasks();
        } catch (err) {
            setError(err.response?.data?.message || "Unable to assign task.");
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this task?")) {
            return;
        }

        try {
            await API.delete(`/tasks/${id}`);
            setMessage("Task deleted successfully!");
            fetchTasks();
        } catch (err) {
            setError(err.response?.data?.message || "Unable to delete task.");
        }
    };

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/");
    };

    return (
        <div className="dashboard-container">
            <header className="dashboard-header">
                <h1>Admin Dashboard</h1>
                <button onClick={handleLogout}>Logout</button>
            </header>

            <h2>Assign New Task</h2>

            {error && <p className="error-message">{error}</p>}
            {message && <p className="success-message">{message}</p>}

            <form className="task-form" onSubmit={handleAssignTask}>
                <input
                    name="title"
                    placeholder="Task Title"
                    value={form.title}
                    onChange={handleChange}
                    required
                />

                <textarea
                    name="description"
                    placeholder="Task Description"
                    value={form.description}
                    onChange={handleChange}
                    required
                />

                <select
                    name="assignedTo"
                    value={form.assignedTo}
                    onChange={handleChange}
                    required
                >
                    <option value="">Select Employee</option>

                    {employees.map((employee) => (
                        <option key={employee._id} value={employee._id}>
                            {employee.name} ({employee.email})
                        </option>
                    ))}
                </select>

                <label>Priority</label>
                <select
                    name="priority"
                    value={form.priority}
                    onChange={handleChange}
                >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                </select>

                <label>Deadline</label>
                <input
                    type="date"
                    name="deadline"
                    value={form.deadline}
                    onChange={handleChange}
                    required
                />

                <button type="submit">Assign Task</button>
            </form>

            <h2>All Employee Tasks</h2>

            <div className="task-list">
                {tasks.length === 0 ? (
                    <p>No tasks found.</p>
                ) : (
                    tasks.map((task) => (
                        <div className="task-card" key={task._id}>
                            <h3>{task.title}</h3>
                            <p>{task.description}</p>
                            <p>Status: {task.status}</p>
                            <p>Priority: {task.priority}</p>
                            <p>
                                Deadline: {new Date(task.deadline).toLocaleDateString()}
                            </p>
                            <p>
                                Assigned To: {task.assignedTo?.name || "Employee"}
                            </p>

                            <button
                                onClick={() => handleDelete(task._id)}
                            >
                                Delete Task
                            </button>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}

export default AdminDashboard;
