import React, { useState, useEffect, useRef } from 'react';
import { Routes, Route, Link, NavLink, useNavigate } from 'react-router-dom';
import './index.css';

// MOCK DATA FOR RECKONING (Since Backend is Bypassed)
const MOCK_DATA = {
  appointments: [
    { id: 1, doctor: 'Dr. Parker (Cardio)', date: '2026-04-10', time: '10:30 AM', reason: 'Annual Heart Checkup', status: 'CONFIRMED' },
    { id: 2, doctor: 'Dr. Strange (Neuro)', date: '2026-04-15', time: '02:00 PM', reason: 'Post-Op Observation', status: 'PENDING' }
  ],
  records: [
    { id: 1, report: 'Blood Panel Analysis', date: '2026-03-28' },
    { id: 2, report: 'Advanced MRI Scan', date: '2026-03-20' },
    { id: 3, report: 'ECG Report', date: '2026-04-01' }
  ],
  prescriptions: [
    { id: 1, medication: 'Amoxicillin 500mg', dosage: '1 Tab / 3 Times Daily' },
    { id: 2, medication: 'Lipitor 20mg', dosage: '1 Tab / Evening' }
  ],
  messages: [
    { id: 1, sender: 'System', text: 'Welcome to the Secure Consultation Room.' },
    { id: 2, sender: 'V/M Assistant', text: 'Dr. Parker will be with you shortly.' }
  ]
};

const App = () => {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('virtualmed_user');
    return savedUser ? JSON.parse(savedUser) : null;
  });

  const [data, setData] = useState({
    appointments: MOCK_DATA.appointments,
    records: MOCK_DATA.records,
    prescriptions: MOCK_DATA.prescriptions,
    loading: false
  });

  const [isCalling, setIsCalling] = useState(false);
  const [stream, setStream] = useState(null);

  const startCall = async () => {
    try {
      const s = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      setStream(s);
      setIsCalling(true);
    } catch (err) { alert('Enable camera access for Consultation'); }
  };

  const endCall = () => {
    if (stream) { stream.getTracks().forEach(t => t.stop()); setStream(null); }
    setIsCalling(false);
  };

  const handleLogin = (userData) => {
    setUser(userData);
    localStorage.setItem('virtualmed_user', JSON.stringify(userData));
  };

  const handleLogout = () => {
    endCall();
    setUser(null);
    localStorage.removeItem('virtualmed_user');
  };

  if (!user) return <Login onLogin={handleLogin} />;

  return (
    <div className="app-container">
      <Navbar user={user} onLogout={handleLogout} />
      <main className="main-content">
        <Routes>
          <Route path="/" element={
            <div className="home-view fade-in">
              <div className="hero-section">
                <h1>Hi, {user.name.split(' ')[0]} 👋</h1>
              </div>
              <QuickActionsSlider />
              <section className="video-chat-section">
                <div className="section-header">
                  <h2>Telemedicine Consultation</h2>
                  <div className="header-actions">
                    <span className="status-badge pulse">CONNECTED</span>
                    {!isCalling && <button className="btn-clean-start" onClick={startCall}>Start Video</button>}
                  </div>
                </div>
                <VirtualConsultation user={user} isCalling={isCalling} stream={stream} endCall={endCall} />
              </section>
              <div className="session-actions-footer">
                <button className="btn-clean-end" onClick={handleLogout}>🚪 End Session</button>
              </div>
            </div>
          } />
          <Route path="/appointments" element={<Appointments user={user} appointments={data.appointments} onUpdate={() => {}} />} />
          <Route path="/records" element={<MedicalRecords records={data.records} />} />
          <Route path="/prescriptions" element={<Prescriptions prescriptions={data.prescriptions} />} />
          <Route path="/profile" element={<Profile user={user} />} />
        </Routes>
      </main>
    </div>
  );
};

const Navbar = ({ user, onLogout }) => {
  const navigate = useNavigate();
  return (
    <nav className="top-nav">
      <div className="nav-container">
        <div className="nav-logo" onClick={() => navigate('/')}>
          <div className="logo-icon">V/M</div>
          <span className="logo-text">VirtualMed</span>
        </div>
        <div className="nav-links">
          <NavLink to="/">Home</NavLink>
          <NavLink to="/appointments">Appointments</NavLink>
          <NavLink to="/records">Records</NavLink>
          <NavLink to="/prescriptions">Pharmacy</NavLink>
        </div>
        <div className="nav-profile">
          <div className="profile-info">
            <span className="profile-name">{user.name}</span>
            <span className="profile-role">{user.role}</span>
          </div>
          <div className="profile-avatar" onClick={() => navigate('/profile')}>{user.name.charAt(0)}</div>
          <button className="btn-logout-red" onClick={onLogout}>Log Out</button>
        </div>
      </div>
    </nav>
  );
};

const QuickActionsSlider = () => {
  const navigate = useNavigate();
  const actions = [
    { path: '/appointments', label: 'Consult', icon: '📅' },
    { path: '/records', label: 'My Reports', icon: '📁' },
    { path: '/records', label: 'Analysis', icon: '🧪' },
    { path: '/prescriptions', label: 'Pharmacy', icon: '💊' },
    { path: '/prescriptions', label: 'Medicine', icon: '✨' }
  ];
  return (
    <div className="slider-container">
      {actions.map((a, i) => (
        <div key={i} className="action-card glass" onClick={() => navigate(a.path)}>
          <span className="action-icon">{a.icon}</span>
          <div className="action-content">
            <h3>{a.label}</h3>
          </div>
          <span className="action-arrow">→</span>
        </div>
      ))}
    </div>
  );
};

const VirtualConsultation = ({ user, isCalling, stream, endCall }) => {
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const [msgList, setMsgList] = useState(MOCK_DATA.messages);
  const [input, setInput] = useState('');
  const videoRef = useRef(null);
  const chatEndRef = useRef(null);

  useEffect(() => { chatEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [msgList]);

  useEffect(() => {
    if (isCalling && videoRef.current && stream) videoRef.current.srcObject = stream;
  }, [isCalling, stream]);

  const handleSend = (e) => {
    e.preventDefault();
    if (!input.trim()) return;
    const newMsg = { id: Date.now(), sender: user.name, text: input };
    setMsgList([...msgList, newMsg]);
    setInput('');
  };

  return (
    <div className="consultation-container glass">
      <div className="video-area">
        {!isCalling ? (
          <div className="video-placeholder">
            <span className="clinical-alert">🩺 Secure Bandwidth Ready</span>
          </div>
        ) : (
          <div className="video-main-frame">
            <video ref={videoRef} autoPlay playsInline muted={isMuted} className={isVideoOff ? 'hidden' : ''} style={{ transform: 'scaleX(-1)' }} />
            {isVideoOff && <div className="video-paused-state">🎥 Video Paused</div>}
            <div className="video-floating-controls">
              <button className="ctrl-btn" onClick={() => setIsMuted(!isMuted)}>{isMuted ? '🔇' : '🎙️'}</button>
              <button className="ctrl-btn" onClick={() => setIsVideoOff(!isVideoOff)}>{isVideoOff ? '🎥❌' : '🎥'}</button>
              <button className="ctrl-btn end-call-btn" onClick={endCall}>🛑</button>
            </div>
          </div>
        )}
      </div>
      <div className="chat-area">
        <div className="messages">
          {msgList.map(m => (
            <div key={m.id} className={`msg ${m.sender === user.name ? 'own' : ''}`}>
              <strong>{m.sender}:</strong> {m.text}
            </div>
          ))}
          <div ref={chatEndRef} />
        </div>
        <form onSubmit={handleSend} className="chat-input">
          <input value={input} onChange={e => setInput(e.target.value)} placeholder="Type msg..." />
          <button type="submit">🚀</button>
        </form>
      </div>
    </div>
  );
};

const Appointments = ({ user, appointments }) => {
  const [show, setShow] = useState(false);
  return (
    <div className="appointments-view fade-in">
      <div className="section-header">
        <h1>Clinical Visits</h1>
        <button onClick={() => setShow(true)} className="btn-primary">+ Schedule</button>
      </div>
      <div className="appointments-grid" style={{ marginTop: '20px' }}>
        {appointments.map(a => (
          <div key={a.id} className="glass appointment-card">
            <span className="status-pill">{a.status}</span>
            <div className="doc-details" style={{ marginTop: '10px' }}>
              <h4>{a.doctor}</h4>
              <p>{a.reason}</p>
            </div>
            <div className="apt-time-box" style={{ marginTop: '10px' }}>
              <span className="schedule-icon-white">📅</span> {a.date} 
              <span className="schedule-icon-white" style={{ marginLeft: '15px' }}>⏰</span> {a.time}
            </div>
          </div>
        ))}
      </div>
      {show && (
        <div className="modal-overlay glass" style={{ position: 'fixed', inset: 0, zIndex: 2000, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.5)' }}>
          <div className="glass modal-card fade-in" style={{ padding: '30px', width: '450px' }}>
            <h2>New Schedule (Simulated)</h2>
            <form className="login-form">
              <select className="form-control">
                <option>Dr. Parker (Cardio)</option>
                <option>Dr. Strange (Neuro)</option>
              </select>
              <input type="date" className="form-control" required />
              <input type="time" className="form-control" required />
              <button type="button" onClick={() => setShow(false)} className="btn-primary">Confirm Booking</button>
              <p className="toggle-auth" onClick={() => setShow(false)}>Cancel</p>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

const MedicalRecords = ({ records }) => (
  <div className="glass content-card fade-in">
    <h2>Medical Records</h2>
    <div className="records-list" style={{ marginTop: '20px' }}>
      {records.map(r => <div key={r.id} className="record-item glass" style={{ padding: '15px', flex: '0 0 250px' }}>📄 {r.report} <p style={{ fontSize: '0.7rem', marginTop: '5px' }}>{r.date}</p></div>)}
    </div>
  </div>
);

const Prescriptions = ({ prescriptions }) => (
  <div className="glass content-card fade-in" style={{ marginTop: '30px' }}>
    <h2>E-Prescriptions</h2>
    <div className="prescriptions-list" style={{ marginTop: '20px' }}>
      {prescriptions.map(p => <div key={p.id} className="p-item glass" style={{ padding: '15px', flex: '0 0 250px' }}>💊 {p.medication} <p style={{ fontSize: '0.7rem', marginTop: '5px' }}>{p.dosage}</p></div>)}
    </div>
  </div>
);

const Profile = ({ user }) => (
  <div className="glass content-card profile fade-in">
    <h2>Access Profile</h2>
    <div className="profile-grid" style={{ marginTop: '30px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px' }}>
      <div className="glass" style={{ padding: '20px' }}><strong>User Name</strong><p>{user.name}</p></div>
      <div className="glass" style={{ padding: '20px' }}><strong>Email Identity</strong><p>{user.email}</p></div>
      <div className="glass" style={{ padding: '20px' }}><strong>Protocol Role</strong><p style={{ textTransform: 'capitalize' }}>{user.role}</p></div>
    </div>
  </div>
);

const Login = ({ onLogin }) => {
  const [authMode, setAuthMode] = useState('login');
  const [role, setRole] = useState('patient');
  const [formData, setFormData] = useState({ name: '', email: '', password: '', phone: '', otp: '' });
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setLoading(true);
    
    // DELAY FOR REALISM THEN AUTO-LOGIN
    setTimeout(() => {
      if (authMode === 'forgot' && step < 3) {
        setStep(step + 1);
        setLoading(false);
      } else {
        const dummyUser = { 
          name: formData.name || 'User Name', 
          email: formData.email || 'user@example.com', 
          role: role 
        };
        onLogin(dummyUser);
      }
    }, 1000);
  };

  return (
    <div className="login-screen">
      <div className="login-card glass-premium fade-in">
        <div className="logo-section">
          <div className="logo-glow"></div>
          <h1>V/M</h1>
        </div>
        
        <div className="role-tabs">
          <button className={role === 'patient' ? 'active' : ''} onClick={() => setRole('patient')}>Patient</button>
          <button className={role === 'doctor' ? 'active' : ''} onClick={() => setRole('doctor')}>Doctor</button>
        </div>

        <form onSubmit={handleSubmit} className="login-form">
          {authMode === 'login' && (
            <>
              <input type="email" placeholder="Any Email" className="form-control" onChange={e => setFormData({ ...formData, email: e.target.value })} required />
              <input type="password" placeholder="Any Password" className="form-control" required />
              <p className="forgot-link" onClick={() => { setAuthMode('forgot'); setStep(1); }}>Forgot password?</p>
            </>
          )}

          {authMode === 'signup' && (
             step === 1 ? (
                <>
                  <input type="text" placeholder="Full Name" className="form-control" onChange={e => setFormData({ ...formData, name: e.target.value })} required />
                  <input type="email" placeholder="Email" className="form-control" onChange={e => setFormData({ ...formData, email: e.target.value })} required />
                  <input type="tel" placeholder="Phone Number" className="form-control" required />
                  <input type="password" placeholder="Password" className="form-control" required />
                </>
             ) : (
                <>
                  <p className="text-muted">Verification code sent (Any Code Works)</p>
                  <input type="text" placeholder="OTP (1234)" className="form-control" required />
                </>
             )
          )}

          {authMode === 'forgot' && (
             <div className="forgot-steps">
                {step === 1 && <input type="email" placeholder="Enter Registration Email" className="form-control" required />}
                {step === 2 && <input type="text" placeholder="Any OTP" className="form-control" required />}
                {step === 3 && <input type="password" placeholder="New Password" className="form-control" required />}
             </div>
          )}

          <button type="submit" className="btn-primary-highlight" disabled={loading}>
            {loading ? 'Authenticating...' : authMode === 'login' ? 'Proceed to System' : (authMode === 'signup' && step === 1) ? 'Verify Details' : 'Confirm'}
          </button>

          <p className="toggle-auth" onClick={() => { setAuthMode(authMode === 'login' ? 'signup' : 'login'); setStep(1); }}>
            {authMode === 'login' ? 'New Enrollment' : 'Already Member? Sign In'}
          </p>
        </form>
      </div>
    </div>
  );
};

export default App;
