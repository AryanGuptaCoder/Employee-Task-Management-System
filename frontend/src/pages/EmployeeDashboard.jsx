
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";

function EmployeeDashboard() {
    const navigate = useNavigate();

    const [tasks, setTasks] = useState([]);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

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

    const updateStatus = async (taskId, status) => {
        setError("");
        setMessage("");

        try {
            await API.put(`/tasks/${taskId}`, { status });

            setTasks((previousTasks) =>
                previousTasks.map((task) =>
                    task._id === taskId ? { ...task, status } : task
                )
            );

            setMessage("Task status updated successfully!");
        } catch (err) {
            setError(
                err.response?.data?.message || "Unable to update task status."
            );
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
                <h1>Employee Dashboard</h1>
                <button onClick={handleLogout}>Logout</button>
            </header>

            <h2>My Assigned Tasks</h2>

            {error && <p className="error-message">{error}</p>}
            {message && <p className="success-message">{message}</p>}

            <div className="task-list">
                {tasks.length === 0 ? (
                    <p>No tasks assigned to you yet.</p>
                ) : (
                    tasks.map((task) => (
                        <div className="task-card" key={task._id}>
                            <h3>{task.title}</h3>
                            <p>{task.description}</p>
                            <p>Priority: {task.priority}</p>
                            <p>Status: {task.status}</p>
                            <p>
                                Deadline:{" "}
                                {new Date(task.deadline).toLocaleDateString()}
                            </p>

                            <label>Update Task Status</label>

                            <select
                                value={task.status}
                                onChange={(e) =>
                                    updateStatus(task._id, e.target.value)
                                }
                            >
                                <option value="Pending">Pending</option>
                                <option value="In Progress">In Progress</option>
                                <option value="Completed">Completed</option>
                            </select>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}

export default EmployeeDashboard;
