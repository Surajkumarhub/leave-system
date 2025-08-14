// server.js
const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

// =========================
// File paths for persistence
// =========================
const employeesFile = path.join(__dirname, 'employees.json');
const leavesFile = path.join(__dirname, 'leaves.json');

// Load data from JSON files or default to empty arrays
let employees = fs.existsSync(employeesFile) ? JSON.parse(fs.readFileSync(employeesFile)) : [];
let leaves = fs.existsSync(leavesFile) ? JSON.parse(fs.readFileSync(leavesFile)) : [];

// Save function
function saveData() {
    fs.writeFileSync(employeesFile, JSON.stringify(employees, null, 2));
    fs.writeFileSync(leavesFile, JSON.stringify(leaves, null, 2));
}

// Generate unique ID
const generateId = () => Math.random().toString(36).substr(2, 9);

// =========================
// API Endpoints
// =========================

// Add Employee
app.post('/addEmployee', (req, res) => {
    const { name, email, department, joiningDate } = req.body;

    if (employees.find(emp => emp.email === email)) {
        return res.status(400).json({ error: 'Employee with this email already exists.' });
    }

    const newEmployee = {
        id: generateId(),
        name,
        email,
        department,
        joiningDate,
        leaveBalance: 10,
        leaveRequests: []
    };

    employees.push(newEmployee);
    saveData();

    res.status(201).json(newEmployee);
});

// Get Employees
app.get('/getEmployees', (req, res) => {
    res.json(employees);
});

// Delete Employee
app.post('/deleteEmployee', (req, res) => {
    const { email } = req.body;
    const index = employees.findIndex(emp => emp.email === email);

    if (index === -1) {
        return res.status(404).json({ error: 'Employee not found.' });
    }

    const employeeId = employees[index].id;
    employees.splice(index, 1);

    // Remove associated leaves
    leaves = leaves.filter(leave => leave.employeeId !== employeeId);

    saveData();
    res.status(200).json({ message: 'Employee deleted successfully.' });
});

// Get Leaves
app.get('/getLeaves', (req, res) => {
    res.json(leaves);
});

// Apply for Leave
app.post('/applyForLeave', (req, res) => {
    const { employeeEmail, startDate, endDate, requestedDays } = req.body;
    const employee = employees.find(emp => emp.email === employeeEmail);

    if (!employee) return res.status(404).json({ error: 'Employee not found.' });

    const start = new Date(startDate);
    const end = new Date(endDate);

    if (end < start) {
        return res.status(400).json({ error: 'End date cannot be before the start date.' });
    }

    if (requestedDays > employee.leaveBalance) {
        return res.status(400).json({ error: 'Insufficient leave balance.' });
    }

    const newLeave = {
        id: generateId(),
        employeeId: employee.id,
        employeeName: employee.name,
        startDate,
        endDate,
        requestedDays,
        status: 'pending',
        timestamp: new Date().toISOString()
    };

    leaves.push(newLeave);
    employee.leaveRequests.push(newLeave.id);

    saveData();
    res.status(201).json(newLeave);
});

// Update Leave Status
app.post('/updateLeaveStatus', (req, res) => {
    const { leaveId, newStatus } = req.body;
    const leave = leaves.find(l => l.id === leaveId);

    if (!leave) return res.status(404).json({ error: 'Leave request not found.' });

    const employee = employees.find(emp => emp.id === leave.employeeId);

    if (newStatus === 'approved') {
        if (employee.leaveBalance < leave.requestedDays) {
            return res.status(400).json({ error: 'Not enough leave balance.' });
        }
        employee.leaveBalance -= leave.requestedDays;
    }

    leave.status = newStatus;
    saveData();
    res.status(200).json(leave);
});

// Get Leave Balance
app.get('/getLeaveBalance', (req, res) => {
    const { email } = req.query;
    const employee = employees.find(emp => emp.email === email);

    if (!employee) return res.status(404).json({ error: 'Employee not found.' });

    res.json({
        employeeName: employee.name,
        email: employee.email,
        leaveBalance: employee.leaveBalance
    });
});

// =========================
// Start Server
// =========================
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
