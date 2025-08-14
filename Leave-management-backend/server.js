const express = require('express');
const cors = require('cors');
const admin = require('firebase-admin');
const serviceAccount = require('./serviceAccountKey.json');

admin.initializeApp({
    credential: admin.credential.cert(serviceAccount)
});
const db = admin.firestore();

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

const calculateWorkingDays = (startDate, endDate) => {
    let count = 0;
    const currentDate = new Date(startDate);
    const lastDate = new Date(endDate);
    while (currentDate <= lastDate) {
        const dayOfWeek = currentDate.getDay();
        if (dayOfWeek !== 0 && dayOfWeek !== 6) {
            count++;
        }
        currentDate.setDate(currentDate.getDate() + 1);
    }
    return count;
};

app.post('/addEmployee', async (req, res) => {
    const { name, email, department, joiningDate } = req.body;

    const employeeRef = db.collection('employees').doc(email);
    const doc = await employeeRef.get();
    if (doc.exists) {
        return res.status(400).json({ error: 'Employee with this email already exists.' });
    }

    const newEmployee = {
        name,
        email,
        department,
        joiningDate,
        leaveBalance: 10,
    };
    await employeeRef.set(newEmployee);
    console.log(`New employee added: ${name}`);
    res.status(201).json(newEmployee);
});

app.get('/getEmployees', async (req, res) => {
    const employeesRef = db.collection('employees');
    const snapshot = await employeesRef.get();
    const employees = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    res.json(employees);
});

app.post('/applyForLeave', async (req, res) => {
    const { employeeEmail, startDate, endDate, requestedDays } = req.body;
    
    const employeeRef = db.collection('employees').doc(employeeEmail);
    const employeeDoc = await employeeRef.get();
    if (!employeeDoc.exists) {
        return res.status(404).json({ error: 'Employee not found.' });
    }
    const employee = employeeDoc.data();

    const start = new Date(startDate);
    const end = new Date(endDate);

    if (end < start) {
        return res.status(400).json({ error: 'End date cannot be before the start date.' });
    }

    if (start < new Date(employee.joiningDate)) {
        return res.status(400).json({ error: 'Cannot apply for leave before the joining date.' });
    }

    if (requestedDays > employee.leaveBalance) {
        return res.status(400).json({ error: `Insufficient leave balance. Requested: ${requestedDays}, Available: ${employee.leaveBalance}` });
    }
    
    const leavesRef = db.collection('leaves');
    const overlappingLeaves = await leavesRef.where('employeeEmail', '==', employeeEmail)
        .where('status', '==', 'approved')
        .get();

    let hasOverlap = false;
    overlappingLeaves.forEach(doc => {
        const leave = doc.data();
        if ((start <= new Date(leave.endDate) && start >= new Date(leave.startDate)) ||
            (end <= new Date(leave.endDate) && end >= new Date(leave.startDate)) ||
            (start <= new Date(leave.startDate) && end >= new Date(leave.endDate))) {
            hasOverlap = true;
        }
    });

    if (hasOverlap) {
        return res.status(400).json({ error: 'Overlapping leave request with an existing approved leave.' });
    }

    const newLeave = {
        employeeId: employeeDoc.id,
        employeeName: employee.name,
        employeeEmail: employee.email,
        startDate,
        endDate,
        requestedDays,
        status: 'pending',
        timestamp: new Date().toISOString()
    };
    const newLeaveRef = await db.collection('leaves').add(newLeave);
    
    console.log(`Leave request submitted by ${employee.name}`);
    res.status(201).json({ id: newLeaveRef.id, ...newLeave });
});

app.get('/getLeaves', async (req, res) => {
    const leavesRef = db.collection('leaves');
    const snapshot = await leavesRef.get();
    const leaves = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    res.json(leaves);
});

app.post('/updateLeaveStatus', async (req, res) => {
    const { leaveId, newStatus } = req.body;
    
    const leaveRef = db.collection('leaves').doc(leaveId);
    const leaveDoc = await leaveRef.get();
    if (!leaveDoc.exists) {
        return res.status(404).json({ error: 'Leave request not found.' });
    }
    const leave = leaveDoc.data();

    if (leave.status === newStatus) {
        return res.status(400).json({ error: `Leave is already ${newStatus}.` });
    }

    const employeeRef = db.collection('employees').doc(leave.employeeEmail);
    const employeeDoc = await employeeRef.get();
    const employee = employeeDoc.data();

    if (newStatus === 'approved') {
        if (employee.leaveBalance < leave.requestedDays) {
            await leaveRef.update({ status: 'rejected' });
            return res.status(400).json({ error: 'Approval would result in a negative leave balance. Request rejected automatically.' });
        }
        await employeeRef.update({ leaveBalance: employee.leaveBalance - leave.requestedDays });
    }

    await leaveRef.update({ status: newStatus });
    console.log(`Leave request for ${employee.name} has been ${newStatus}.`);
    res.status(200).json({ id: leaveDoc.id, ...leave, status: newStatus });
});

app.post('/deleteEmployee', async (req, res) => {
    const { email } = req.body;
    const employeeRef = db.collection('employees').doc(email);
    const employeeDoc = await employeeRef.get();

    if (!employeeDoc.exists) {
        return res.status(404).json({ error: 'Employee not found.' });
    }
    await employeeRef.delete();
    
    const leavesToDelete = await db.collection('leaves').where('employeeEmail', '==', email).get();
    const batch = db.batch();
    leavesToDelete.forEach(doc => {
        batch.delete(doc.ref);
    });
    await batch.commit();

    console.log(`Employee with email ${email} has been deleted.`);
    res.status(200).json({ message: 'Employee deleted successfully.' });
});

app.listen(PORT, () => {
    console.log(`Backend server is running on http://localhost:${PORT}`);
});
