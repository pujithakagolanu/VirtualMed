const BASE_URL = 'http://localhost:3001';

document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    const bookingForm = document.getElementById('bookingForm');
    const dashboardType = document.getElementById('dashboardType'); // Hidden marker in dashboard HTML
    const forgotPasswordLink = document.getElementById('forgotPassword');

    if (loginForm) initLogin(loginForm);
    if (registerForm) initRegister(registerForm);
    if (bookingForm) initPatient(bookingForm);
    if (forgotPasswordLink) initForgotPassword(forgotPasswordLink);
    if (dashboardType && dashboardType.value === 'doctor') initDoctor();
});

// Login Logic
function initLogin(form) {
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('email').value.trim();
        const password = document.getElementById('password').value.trim();
        const errorEl = document.getElementById('errorMessage');

        try {
            const response = await fetch(`${BASE_URL}/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });

            const data = await response.json();
            if (data.success) {
                localStorage.setItem('virtualmed_user', JSON.stringify(data.user));
                if (data.user.role === 'patient') window.location.href = 'patient-dashboard.html';
                else window.location.href = 'doctor-dashboard.html';
            } else {
                errorEl.textContent = data.message || 'Login failed';
            }
        } catch (err) {
            errorEl.textContent = 'Server connection failed';
        }
    });
}

// Register Logic
function initRegister(form) {
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const name = document.getElementById('regName').value.trim();
        const email = document.getElementById('regEmail').value.trim();
        const password = document.getElementById('regPassword').value.trim();
        const role = document.getElementById('regRole').value;
        const errorEl = document.getElementById('registerError');

        try {
            const response = await fetch(`${BASE_URL}/signup`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, email, password, role })
            });

            const data = await response.json();
            if (data.success) {
                alert('Account created successfully! Please log in.');
                window.location.href = 'index.html';
            } else {
                errorEl.textContent = data.message || 'Registration failed';
            }
        } catch (err) {
            errorEl.textContent = 'Server connection failed';
        }
    });
}

// Forgot Password (Simplified for Static)
function initForgotPassword(link) {
    link.addEventListener('click', async (e) => {
        e.preventDefault();
        const email = prompt('Enter your registered email:');
        if (!email) return;

        try {
            const res = await fetch(`${BASE_URL}/forgot-password`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email })
            });
            const data = await res.json();
            if (data.success) {
                const otp = prompt('Check your email! Enter the 4-digit code (use 1234 for demo):');
                if (otp === '1234') {
                    const newPass = prompt('Enter your new password:');
                    if (newPass) {
                        await fetch(`${BASE_URL}/reset-password`, {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ email, newPassword: newPass })
                        });
                        alert('Password reset successful!');
                    }
                } else {
                    alert('Invalid verification code.');
                }
            } else {
                alert('Email not found.');
            }
        } catch (err) { alert('Server error'); }
    });
}

// Patient Logic
async function initPatient(form) {
    const doctorSelect = document.getElementById('doctorSelect');
    const aptList = document.getElementById('patientAptList');
    const user = JSON.parse(localStorage.getItem('virtualmed_user')) || { name: 'Guest' };

    // Fetch doctors
    try {
        const response = await fetch(`${BASE_URL}/doctors`);
        const doctors = await response.json();
        doctors.forEach(doc => {
            const opt = document.createElement('option');
            opt.value = `${doc.name} (${doc.specialty})`;
            opt.textContent = `${doc.name} - ${doc.specialty}`;
            doctorSelect.appendChild(opt);
        });
    } catch (err) { console.error('Doctors load failed'); }

    fetchAppointments(aptList);

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const doctor = doctorSelect.value;
        const date = document.getElementById('aptDate').value;
        const time = document.getElementById('aptTime').value;

        try {
            const res = await fetch(`${BASE_URL}/appointment`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name: user.name, doctor, date, time })
            });
            if (res.ok) {
                alert('Success!');
                form.reset();
                fetchAppointments(aptList);
            }
        } catch (err) { alert('Booking failed'); }
    });
}

// Doctor Logic
async function initDoctor() {
    const tableBody = document.getElementById('doctorAptTable');
    try {
        const response = await fetch(`${BASE_URL}/appointments`);
        const data = await response.json();
        renderDoctorTable(tableBody, data);
    } catch (err) { console.error('Appointments load failed'); }
}

function renderDoctorTable(table, data) {
    table.innerHTML = '';
    data.forEach(apt => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${apt.patient || apt.name}</td>
            <td>${apt.doctor}</td>
            <td>${apt.date}</td>
            <td>${apt.time}</td>
            <td><span style="color: green">Confirmed</span></td>
        `;
        table.appendChild(tr);
    });
}

async function fetchAppointments(container) {
    if (!container) return;
    try {
        const response = await fetch(`${BASE_URL}/appointments`);
        const data = await response.json();
        container.innerHTML = data.map(apt => `
            <div class="glass" style="padding: 15px; margin-bottom: 12px; border-radius: 12px; background: rgba(0,0,0,0.05)">
                <strong>${apt.doctor}</strong><br>
                <small>${apt.date} at ${apt.time}</small>
            </div>
        `).join('') || '<p>No appointments yet.</p>';
    } catch (err) { container.innerHTML = 'Error loading data'; }
}

function logout() {
    localStorage.removeItem('virtualmed_user');
    window.location.href = 'index.html';
}
