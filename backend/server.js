import express from 'express';
import cors from 'cors';
import bodyParser from 'body-parser';
import { createRequire } from 'module';
import fs from 'fs';
import path from 'path';

const require = createRequire(import.meta.url);
const XLSX = require('xlsx');

const app = express();
const PORT = 3001;
const EXCEL_PATH = path.join(process.cwd(), 'database.xlsx');

app.use(cors());
app.use(bodyParser.json());

let users = [];
let appointments = [];
let records = [];
let prescriptions = [];
let messages = [];

const saveDataToExcel = () => {
    try {
        const wb = XLSX.utils.book_new();
        const sheetsData = { 
            'Users': users, 
            'Appointments': appointments, 
            'Records': records, 
            'Prescriptions': prescriptions, 
            'Messages': messages 
        };

        for (const [name, data] of Object.entries(sheetsData)) {
            const ws = XLSX.utils.json_to_sheet(data.length > 0 ? data : [{}]);
            XLSX.utils.book_append_sheet(wb, ws, name);
        }
        XLSX.writeFile(wb, EXCEL_PATH);
        console.log('✅ DB Synced: database.xlsx updated.');
    } catch (err) {
        console.error('❌ Excel Save Error:', err.message);
    }
};

const loadDataFromExcel = () => {
    if (!fs.existsSync(EXCEL_PATH)) {
        console.log('ℹ️ Init: Creating database.xlsx with seed data.');
        users = [{ id: 1, name: "pujitha", email: "pujitha@gmail.com", password: "123", role: "patient", joined: "2024-01-10" }];
        saveDataToExcel();
        return;
    }

    try {
        const wb = XLSX.readFile(EXCEL_PATH);
        const safeLoad = (name) => {
            const sheet = wb.Sheets[name];
            if (!sheet) return [];
            return XLSX.utils.sheet_to_json(sheet).filter(r => Object.keys(r).length > 1);
        };

        users = safeLoad('Users');
        appointments = safeLoad('Appointments');
        records = safeLoad('Records');
        prescriptions = safeLoad('Prescriptions');
        messages = safeLoad('Messages');
        console.log(`📖 Persistence: Loaded ${users.length} users.`);
    } catch (err) {
        console.error('❌ Excel Load Error:', err.message);
    }
};

loadDataFromExcel();

app.post('/login', (req, res) => {
    const user = users.find(u => String(u.email) === String(req.body.email) && String(u.password) === String(req.body.password));
    if (user) res.json({ success: true, user });
    else res.json({ success: false, message: "Invalid credentials" });
});

app.post('/signup', (req, res) => {
    if (users.find(u => u.email === req.body.email)) return res.json({ success: false, message: "Exists" });
    const newUser = { id: Date.now(), ...req.body, joined: new Date().toISOString() };
    users.push(newUser);
    saveDataToExcel();
    res.json({ success: true, user: newUser });
});

app.post('/appointment', (req, res) => {
    const newApt = { id: Date.now(), ...req.body, status: "Scheduled" };
    appointments.push(newApt);
    saveDataToExcel();
    res.json({ success: true, appointment: newApt });
});

app.get('/appointments', (req, res) => res.json(appointments));
app.get('/records', (req, res) => res.json(records));
app.get('/prescriptions', (req, res) => res.json(prescriptions));
app.get('/messages', (req, res) => res.json(messages));

app.post('/messages', (req, res) => {
    const msg = { id: Date.now(), ...req.body, time: new Date().toLocaleTimeString() };
    messages.push(msg);
    saveDataToExcel();
    res.json({ success: true, message: msg });
});

app.post('/forgot-password', (req, res) => {
    const user = users.find(u => u.email === req.body.email);
    if (!user) return res.json({ success: false, message: "User not found" });
    console.log(`🔑 OTP 1234 sent to: ${req.body.email}`);
    res.json({ success: true });
});

app.post('/verify-otp', (req, res) => {
    if (req.body.otp === '1234') res.json({ success: true });
    else res.json({ success: false, message: "Invalid OTP" });
});

app.post('/reset-password', (req, res) => {
    const userIndex = users.findIndex(u => u.email === req.body.email);
    if (userIndex === -1) return res.json({ success: false, message: "Internal Error" });
    users[userIndex].password = req.body.newPassword;
    saveDataToExcel();
    res.json({ success: true });
});

app.listen(PORT, () => console.log(`🚀 Excel Persistent DB running on http://localhost:${PORT}`));
