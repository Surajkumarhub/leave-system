import React, { useEffect, useState } from "react";
import "./App.css";

const BASE = "http://localhost:3000";

const api = {
    addEmployee: async (payload) => {
        const res = await fetch(`${BASE}/addEmployee`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed to add employee");
        return data;
    },
    getEmployees: async () => {
        const res = await fetch(`${BASE}/getEmployees`);
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed to fetch employees");
        return data;
    },
    getLeaves: async () => {
        const res = await fetch(`${BASE}/getLeaves`);
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed to fetch leaves");
        return data;
    },
    applyForLeave: async (payload) => {
        const res = await fetch(`${BASE}/applyForLeave`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed to apply leave");
        return data;
    },
    updateLeaveStatus: async (payload) => {
        const res = await fetch(`${BASE}/updateLeaveStatus`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed to update leave");
        return data;
    },
    deleteEmployee: async (email) => {
        const res = await fetch(`${BASE}/deleteEmployee`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed to delete employee");
        return data;
    },
};

const calculateWorkingDays = (startDate, endDate) => {
    let count = 0;
    const current = new Date(startDate);
    const last = new Date(endDate);
    while (current <= last) {
        const dow = current.getDay();
        if (dow !== 0 && dow !== 6) count++;
        current.setDate(current.getDate() + 1);
    }
    return count;
};

export default function App() {
    const [employees, setEmployees] = useState([]);
    const [leaves, setLeaves] = useState([]);
    const [loading, setLoading] = useState(true);
    const [busy, setBusy] = useState(false);
    const [msg, setMsg] = useState("");

    const [empForm, setEmpForm] = useState({
        name: "",
        email: "",
        department: "",
        joiningDate: "",
    });

    const [leaveForm, setLeaveForm] = useState({
        employeeEmail: "",
        startDate: "",
        endDate: "",
    });

    const refresh = async () => {
        setLoading(true);
        try {
            const [emps, lvs] = await Promise.all([api.getEmployees(), api.getLeaves()]);
            setEmployees(emps);
            setLeaves(lvs);
        } catch (e) {
            console.error(e);
            setMsg(e.message || "Error loading data");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        refresh();
    }, []);

    const handleAddEmployee = async () => {
        if (!empForm.name || !empForm.email || !empForm.department || !empForm.joiningDate) {
            return setMsg("Please fill all employee fields.");
        }
        setBusy(true);
        setMsg("Adding employee...");
        try {
            await api.addEmployee(empForm);
            setEmpForm({ name: "", email: "", department: "", joiningDate: "" });
            await refresh();
            setMsg("Employee added ✅");
        } catch (e) {
            setMsg(e.message);
        } finally {
            setBusy(false);
        }
    };

    const handleApplyLeave = async () => {
        if (!leaveForm.employeeEmail || !leaveForm.startDate || !leaveForm.endDate) {
            return setMsg("Please fill all leave fields.");
        }

        const emp = employees.find((e) => e.email === leaveForm.employeeEmail);
        if (!emp) return setMsg("Employee not found.");

        const start = new Date(leaveForm.startDate);
        const end = new Date(leaveForm.endDate);
        if (end < start) return setMsg("End date cannot be before start date.");
        if (start < new Date(emp.joiningDate)) return setMsg("Cannot apply before joining date.");

        const requestedDays = calculateWorkingDays(leaveForm.startDate, leaveForm.endDate);

        setBusy(true);
        setMsg("Submitting leave...");
        try {
            await api.applyForLeave({
                employeeEmail: leaveForm.employeeEmail,
                startDate: leaveForm.startDate,
                endDate: leaveForm.endDate,
                requestedDays,
            });
            setLeaveForm({ employeeEmail: "", startDate: "", endDate: "" });
            await refresh();
            setMsg("Leave submitted ✅");
        } catch (e) {
            setMsg(e.message);
        } finally {
            setBusy(false);
        }
    };

    const handleUpdateLeave = async (leaveId, newStatus) => {
        setBusy(true);
        setMsg(`Updating leave to ${newStatus}...`);
        try {
            await api.updateLeaveStatus({ leaveId, newStatus });
            await refresh();
            setMsg(`Leave ${newStatus} ✅`);
        } catch (e) {
            setMsg(e.message);
        } finally {
            setBusy(false);
        }
    };

    const handleDeleteEmployee = async (email) => {
        if (!window.confirm("Delete this employee and their leaves?")) return;
        setBusy(true);
        setMsg("Deleting employee...");
        try {
            await api.deleteEmployee(email);
            await refresh();
            setMsg("Employee deleted ✅");
        } catch (e) {
            setMsg(e.message);
        } finally {
            setBusy(false);
        }
    };

    const StatusColor = (status) => {
        switch (status) {
            case "approved":
                return "green";
            case "rejected":
                return "red";
            case "pending":
            default:
                return "orange";
        }
    };

    return (
        <div className="app">
            <h1>Mini Leave Management System</h1>

            {msg && <div className="banner">{msg}</div>}

            {loading ? (
                <p>Loading data…</p>
            ) : (
                <>
                    <section className="card">
                        <h2>Add New Employee</h2>
                        <div className="row">
                            <input
                                type="text"
                                placeholder="Full Name"
                                value={empForm.name}
                                onChange={(e) => setEmpForm({ ...empForm, name: e.target.value })}
                            />
                            <input
                                type="email"
                                placeholder="Email"
                                value={empForm.email}
                                onChange={(e) => setEmpForm({ ...empForm, email: e.target.value })}
                            />
                            <input
                                type="text"
                                placeholder="Department"
                                value={empForm.department}
                                onChange={(e) => setEmpForm({ ...empForm, department: e.target.value })}
                            />
                            <input
                                type="date"
                                value={empForm.joiningDate}
                                onChange={(e) => setEmpForm({ ...empForm, joiningDate: e.target.value })}
                            />
                            <button disabled={busy} onClick={handleAddEmployee}>
                                {busy ? "Please wait…" : "Add Employee"}
                            </button>
                        </div>
                    </section>

                    <section className="card">
                        <h2>Apply for Leave</h2>
                        <div className="row">
                            <select
                                value={leaveForm.employeeEmail}
                                onChange={(e) => setLeaveForm({ ...leaveForm, employeeEmail: e.target.value })}
                            >
                                <option value="">Select Employee</option>
                                {employees.map((emp) => (
                                    <option key={emp.id} value={emp.email}>
                                        {emp.name} ({emp.email})
                                    </option>
                                ))}
                            </select>
                            <input
                                type="date"
                                value={leaveForm.startDate}
                                onChange={(e) => setLeaveForm({ ...leaveForm, startDate: e.target.value })}
                            />
                            <input
                                type="date"
                                value={leaveForm.endDate}
                                onChange={(e) => setLeaveForm({ ...leaveForm, endDate: e.target.value })}
                            />
                            <button disabled={busy} onClick={handleApplyLeave}>
                                Submit Leave
                            </button>
                        </div>
                    </section>

                    <section className="card">
                        <h2>Current Employees</h2>
                        {employees.length === 0 ? (
                            <p>No employees yet.</p>
                        ) : (
                            <table>
                                <thead>
                                    <tr>
                                        <th>Name</th>
                                        <th>Email</th>
                                        <th>Department</th>
                                        <th>Joining Date</th>
                                        <th>Leave Balance</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {employees.map((emp) => (
                                        <tr key={emp.id}>
                                            <td>{emp.name}</td>
                                            <td>{emp.email}</td>
                                            <td>{emp.department}</td>
                                            <td>{emp.joiningDate}</td>
                                            <td>{Number(emp.leaveBalance).toFixed(1)} days</td>
                                            <td>
                                                <button className="danger" disabled={busy} onClick={() => handleDeleteEmployee(emp.email)}>
                                                    Delete
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </section>

                    <section className="card">
                        <h2>Leave Requests</h2>
                        {leaves.length === 0 ? (
                            <p>No leave requests found.</p>
                        ) : (
                            <table>
                                <thead>
                                    <tr>
                                        <th>Employee</th>
                                        <th>From</th>
                                        <th>To</th>
                                        <th>Days</th>
                                        <th>Status</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {leaves.map((lv) => (
                                        <tr key={lv.id}>
                                            <td>{lv.employeeName}</td>
                                            <td>{lv.startDate}</td>
                                            <td>{lv.endDate}</td>
                                            <td>{lv.requestedDays}</td>
                                            <td>
                                                <span className={`badge ${lv.status}`}>{lv.status}</span>
                                            </td>
                                            <td>
                                                {lv.status === "pending" ? (
                                                    <>
                                                        <button
                                                            className="success"
                                                            disabled={busy}
                                                            onClick={() => handleUpdateLeave(lv.id, "approved")}
                                                        >
                                                            Approve
                                                        </button>
                                                        <button
                                                            className="warning"
                                                            disabled={busy}
                                                            onClick={() => handleUpdateLeave(lv.id, "rejected")}
                                                        >
                                                            Reject
                                                        </button>
                                                    </>
                                                ) : (
                                                    <em>—</em>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </section>
                </>
            )}
        </div>
    );
}
