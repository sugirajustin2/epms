const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();
app.use(cors());
app.use(bodyParser.json());

// Database Connection
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',      
    password: '',      
    database: 'EPMS'
});

db.connect((err) => {
    if (err) {
        console.error('Database connection failed: ' + err.stack);
        return;
    }
    console.log('Connected to EPMS Database.');
});

// --- REGISTER / CREATE ACCOUNT ROUTE ---
app.post('/api/register', (req, res) => {
    const { username, password } = req.body;
    
    db.query('SELECT * FROM Users WHERE username = ?', [username], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        if (results && results.length > 0) {
            return res.status(400).json({ message: "Iri zina ryamaze gukoreshwa! Koresha irindi." });
        }

        const sql = 'INSERT INTO Users (username, password) VALUES (?, ?)';
        db.query(sql, [username, password], (err, result) => {
            if (err) return res.status(500).json({ error: err.message });
            res.status(201).json({ message: "Konti yawe yafunguwe neza! Ngaho cyura ubu rero." });
        });
    });
});

// --- AUTHENTICATION ROUTE ---
app.post('/api/login', (req, res) => { 
    const { username, password } = req.body;
    db.query('SELECT * FROM Users WHERE username = ? AND password = ?', [username, password], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        if (results && results.length > 0) {
            res.status(200).json({ message: "Login successful", user: results[0].username });
        } else {
            res.status(401).json({ message: "Invalid credentials" });
        }
    });
});

// --- DEPARTMENT ROUTE ---
app.post('/api/departments', (req, res) => {
    const { departmentCode, departmentName } = req.body;
    const sql = 'INSERT INTO Department (departmentCode, departmentName) VALUES (?, ?)';
    db.query(sql, [departmentCode, departmentName], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        res.status(201).json({ message: 'Department registered successfully!' });
    });
});

app.get('/api/departments', (req, res) => {
    db.query('SELECT * FROM Department', (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results || []);
    });
});

// --- EMPLOYEE ROUTE ---
app.post('/api/employees', (req, res) => {
    const { employeeNumber, firstName, lastName, address, position, telephone, gender, hiredDate, departmentCode } = req.body;
    const sql = 'INSERT INTO Employee VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)';
    db.query(sql, [employeeNumber, firstName, lastName, address, position, telephone, gender, hiredDate, departmentCode], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        res.status(201).json({ message: 'Employee registered successfully!' });
    });
});

app.get('/api/employees', (req, res) => {
    db.query('SELECT * FROM Employee', (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results || []);
    });
});

// --- SALARY ROUTES ---
app.post('/api/salaries', (req, res) => {
    const { employeeNumber, grossSalary, totalDeduction, monthOfPayment } = req.body;
    const netSalary = parseFloat(grossSalary) - parseFloat(totalDeduction);
    const sql = 'INSERT INTO Salary (employeeNumber, grossSalary, totalDeduction, netSalary, monthOfPayment) VALUES (?, ?, ?, ?, ?)';
    db.query(sql, [employeeNumber, grossSalary, totalDeduction, netSalary, monthOfPayment], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        res.status(201).json({ message: 'Salary processed successfully!' });
    });
});

app.get('/api/salaries', (req, res) => {
    const sql = `SELECT Salary.*, Employee.firstName, Employee.lastName 
                 FROM Salary 
                 LEFT JOIN Employee ON Salary.employeeNumber = Employee.employeeNumber`;
    db.query(sql, (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results || []);
    });
});

app.put('/api/salaries/:id', (req, res) => {
    const { id } = req.params;
    const { grossSalary, totalDeduction, monthOfPayment } = req.body;
    const netSalary = parseFloat(grossSalary) - parseFloat(totalDeduction);
    const sql = 'UPDATE Salary SET grossSalary = ?, totalDeduction = ?, netSalary = ?, monthOfPayment = ? WHERE salaryId = ?';
    db.query(sql, [grossSalary, totalDeduction, netSalary, monthOfPayment, id], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Salary record updated successfully!' });
    });
});

app.delete('/api/salaries/:id', (req, res) => {
    const { id } = req.params;
    db.query('DELETE FROM Salary WHERE salaryId = ?', [id], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Salary record deleted!' });
    });
});

// --- REPORTS ROUTE ---
app.get('/api/reports', (req, res) => {
    // Kuri ubu niba nta 'paymentDate' mufite mu meza, ntabwo iri buze gupfa, iza kwerekana byose kubera LEFT JOIN
    const sql = `SELECT Salary.*, Employee.firstName, Employee.lastName, Department.departmentName 
                 FROM Salary 
                 LEFT JOIN Employee ON Salary.employeeNumber = Employee.employeeNumber
                 LEFT JOIN Department ON Employee.departmentCode = Department.departmentCode`;
                 
    db.query(sql, (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results || []);
    });
});

app.listen(5000, () => console.log('Backend running server on port 5000'));