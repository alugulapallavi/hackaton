import React, { useState, useEffect, useRef } from 'react';
import { 
  Activity, Shield, HeartPulse, User, Users, Calendar, Pill, 
  FlaskConical, Settings, HelpCircle, PhoneCall, AlertTriangle, 
  ChevronRight, Volume2, MessageSquare, Send, Plus, Check, X, 
  TrendingUp, Clock, FileText, CheckSquare, Trash2, Moon, Sun, 
  Mic, RefreshCw, BarChart2, Bell
} from 'lucide-react';

// Setup audio context for Emergency Buzzer sound (sine wave synthesizer)
let audioCtx = null;
let buzzerInterval = null;

const playBuzzerSound = () => {
  try {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
    
    // Play double beep
    const playBeep = (freq, duration) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.3, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + duration - 0.05);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + duration);
    };

    playBeep(880, 0.35);
    setTimeout(() => playBeep(880, 0.35), 400);

  } catch (e) {
    console.log("Audio not allowed or supported yet", e);
  }
};

const startBuzzer = () => {
  if (buzzerInterval) clearInterval(buzzerInterval);
  playBuzzerSound();
  buzzerInterval = setInterval(playBuzzerSound, 1200);
};

const stopBuzzer = () => {
  if (buzzerInterval) {
    clearInterval(buzzerInterval);
    buzzerInterval = null;
  }
};

export default function App() {
  // Theme & Session states
  const [theme, setTheme] = useState('dark');
  const [currentView, setCurrentView] = useState('home'); // home, patient, doctor, staff, pharmacy, lab, admin
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  
  // Shared Live Simulation State
  const [emergencies, setEmergencies] = useState([
    { id: 'em1', name: 'K. Subba Rao', symptoms: 'Severe Chest pain, radiating to left arm', time: '10 mins ago', status: 'active', severity: 'critical' }
  ]);
  const [buzzerActive, setBuzzerActive] = useState(false);
  
  const [appointments, setAppointments] = useState([
    { id: 'ap1', patientName: 'Ravi Kumar', patientId: 'u1', doctorName: 'Dr. Srinivas Rao', doctorId: 'u2', dateTime: '2026-07-08T10:00', status: 'scheduled', reason: 'Routine cardiac health monitoring', specialty: 'Cardiologist' },
    { id: 'ap2', patientName: 'Praveen Reddy', patientId: 'u7', doctorName: 'Dr. Srinivas Rao', doctorId: 'u2', dateTime: '2026-07-08T11:30', status: 'scheduled', reason: 'Post-surgery review', specialty: 'Cardiologist' }
  ]);
  
  const [prescriptions, setPrescriptions] = useState([
    {
      id: 'pr1',
      patientId: 'u1',
      patientName: 'Ravi Kumar',
      doctorName: 'Dr. Srinivas Rao',
      date: '2026-07-01',
      medicines: [
        { name: 'Atorvastatin 10mg', dosage: '0-0-1', durationDays: 30, instructions: 'At bedtime', adherence: true },
        { name: 'Aspirin 75mg', dosage: '1-0-0', durationDays: 30, instructions: 'After breakfast', adherence: false }
      ],
      notes: 'Continue light walking. Avoid heavy sodium diets.',
      followUpRequired: true,
      followUpAssignee: 'doctor'
    }
  ]);

  const [labReports, setLabReports] = useState([
    {
      id: 'lr1',
      patientId: 'u1',
      patientName: 'Ravi Kumar',
      testName: 'Lipid Profile Panel',
      category: 'blood',
      reportDate: '2026-06-28',
      resultSummary: 'Total Cholesterol: 240 mg/dL (High), LDL: 160 mg/dL (High), HDL: 45 mg/dL (Normal)',
      aiExplanation: 'మీ లిపిడ్ ప్రొఫైల్ రక్త పరీక్ష ఫలితాలు కొలెస్ట్రాల్ స్థాయిలు ఎక్కువగా ఉన్నాయని చూపిస్తున్నాయి. ముఖ్యంగా LDL (చెడు కొలెస్ట్రాల్) 160 mg/dL వద్ద ఎక్కువగా ఉంది (సాధారణంగా 100 కంటే తక్కువ ఉండాలి). ఇది గుండె జబ్బుల ప్రమాదాన్ని పెంచుతుంది. మీ వైద్యులు సూచించిన ఆహార మార్పులు మరియు మందులను క్రమం తప్పకుండా పాటించండి.',
      disclaimer: 'AI-generated explanation is for informational purposes only. Please consult your physician for clinical interpretation.'
    }
  ]);

  const [medicines, setMedicines] = useState([
    { id: 'm1', name: 'Atorvastatin 10mg', unitsAvailable: 150, strips: 15, expiryDate: '2027-12-15', batchNumber: 'BAT-ATV-01', supplier: 'Aurobindo Pharma', minThreshold: 30, costPerUnit: 15 },
    { id: 'm2', name: 'Metformin 500mg', unitsAvailable: 250, strips: 25, expiryDate: '2026-08-30', batchNumber: 'BAT-MET-11', supplier: 'Dr. Reddy\'s Labs', minThreshold: 40, costPerUnit: 5 },
    { id: 'm3', name: 'Aspirin 75mg', unitsAvailable: 180, strips: 18, expiryDate: '2027-04-10', batchNumber: 'BAT-ASP-43', supplier: 'Cipla Ltd', minThreshold: 30, costPerUnit: 3 },
    { id: 'm4', name: 'Pantoprazole 40mg', unitsAvailable: 12, strips: 1, expiryDate: '2026-09-01', batchNumber: 'BAT-PAN-09', supplier: 'Sun Pharma', minThreshold: 20, costPerUnit: 8 },
    { id: 'm5', name: 'Paracetamol 650mg', unitsAvailable: 300, strips: 30, expiryDate: '2026-06-01', batchNumber: 'BAT-PCM-88', supplier: 'GlaxoSmithKline', minThreshold: 50, costPerUnit: 2 }
  ]);

  const [beds, setBeds] = useState([
    { id: 101, ward: 'ICU A', occupied: true, patientName: 'G. Rama Devi' },
    { id: 102, ward: 'ICU A', occupied: false, patientName: '' },
    { id: 103, ward: 'ICU B', occupied: true, patientName: 'K. Subba Rao' },
    { id: 104, ward: 'General Ward', occupied: true, patientName: 'Ravi Kumar' },
    { id: 105, ward: 'General Ward', occupied: false, patientName: '' },
    { id: 106, ward: 'General Ward', occupied: false, patientName: '' }
  ]);

  const [followUps, setFollowUps] = useState([
    { id: 'f1', patientName: 'Ravi Kumar', date: '2026-07-10', status: 'pending', assignee: 'doctor', notes: 'Evaluate drug tolerance' }
  ]);

  const [notifications, setNotifications] = useState([
    { id: 1, title: 'Welcome to MediVerse AI', message: 'Hospital ecosystem fully initialized.', type: 'info', read: false }
  ]);

  // Chatbot State
  const [chatOpen, setChatOpen] = useState(false);
  const [chatMessages, setChatMessages] = useState([
    { sender: 'bot', text: 'Welcome to MediVerse AI Customer Support. How can I help you today? Please choose "Normal Consultation" or "Emergency" for quick triage.' }
  ]);
  const [chatInput, setChatInput] = useState('');
  const chatbotEndRef = useRef(null);

  // Sound and emergency alerts hook
  useEffect(() => {
    if (buzzerActive) {
      startBuzzer();
    } else {
      stopBuzzer();
    }
    return () => stopBuzzer();
  }, [buzzerActive]);

  useEffect(() => {
    if (chatbotEndRef.current) {
      chatbotEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatMessages, chatOpen]);

  // Navigation handlers
  const handleToggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  };

  const triggerGlobalEmergency = (symptomsText = "Critical emergency button pressed.", patientName = "Anonymous Patient") => {
    const newEmergency = {
      id: 'em_' + Math.random().toString(36).substr(2, 9),
      name: patientName,
      symptoms: symptomsText,
      time: 'Just now',
      status: 'active',
      severity: 'critical'
    };
    setEmergencies(prev => [newEmergency, ...prev]);
    setBuzzerActive(true);

    const newNotif = {
      id: Date.now(),
      title: '🚨 RED EMERGENCY ALERT',
      message: `Emergency patient ${patientName} queued: ${symptomsText}`,
      type: 'emergency',
      read: false
    };
    setNotifications(prev => [newNotif, ...prev]);
  };

  const handleLogin = (role) => {
    let details = {};
    let email = `${role}@mediverse.com`;
    let name = '';

    if (role === 'patient') {
      name = 'Ravi Kumar';
      details = {
        age: 34,
        gender: 'Male',
        bloodGroup: 'O+',
        phone: '9876543210',
        insuranceProvider: 'Star Health Insurance',
        policyNumber: 'SHI-883921-A',
        limit: 500000,
        claimed: 45000
      };
    } else if (role === 'doctor') {
      name = 'Dr. Srinivas Rao';
      details = { specialty: 'Cardiologist', room: 'OPD-102' };
    } else if (role === 'staff') {
      name = 'Latha Reddy';
      details = { room: 'Nursing Desk A' };
    } else if (role === 'pharmacy') {
      name = 'Anil Kumar';
    } else if (role === 'laboratory') {
      name = 'Meena Sharma';
    } else if (role === 'admin') {
      name = 'Admin Chief';
    }

    setCurrentUser({ name, role, email, details });
    setIsLoggedIn(true);
    setCurrentView(role);

    // Push standard alert
    setNotifications(prev => [
      { id: Date.now(), title: 'Secure Access Granted', message: `Logged in as ${name} (${role})`, type: 'info', read: false },
      ...prev
    ]);
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setCurrentUser(null);
    setCurrentView('home');
  };

  // Chatbot message engine
  const handleSendChatMessage = async (customText = null) => {
    const text = customText || chatInput;
    if (!text.trim()) return;

    if (!customText) {
      setChatMessages(prev => [...prev, { sender: 'user', text }]);
      setChatInput('');
    }

    // AI Symptom analysis simulation
    setTimeout(() => {
      const lower = text.toLowerCase();
      let botReply = '';
      let isEmergency = false;

      const criticalKeywords = ['chest pain', 'heart attack', 'breathless', 'stroke', 'bleeding', 'unconscious', 'difficulty breathing', 'గుండె నొప్పి', 'శ్వాస'];
      if (criticalKeywords.some(kw => lower.includes(kw)) || lower === 'emergency') {
        isEmergency = true;
        botReply = `🚨 EMERGENCY DETECTED! Please call 108 immediately or proceed to the nearest hospital. I have activated the hospital buzzer and added you to the doctor's Emergency Queue.`;
        triggerGlobalEmergency(text, currentUser ? currentUser.name : 'Web Visitor');
      } else if (lower.includes('headache') || lower.includes('migraine')) {
        botReply = `You mentioned headaches. We recommend consulting a Neurologist. You can book an appointment with our specialist Dr. Srinivas Rao. Note: This recommendation is informational.`;
      } else if (lower.includes('cough') || lower.includes('fever') || lower.includes('cold')) {
        botReply = `You have symptoms matching a cold/fever. We recommend consulting a General Physician. Rest well and hydrate. Note: This suggestion is informational.`;
      } else if (lower.includes('bone') || lower.includes('joint') || lower.includes('fracture')) {
        botReply = `For bone or joint related issues, consulting an Orthopedic specialist is advised. Would you like to check doctor availability?`;
      } else if (lower.includes('schedule') || lower.includes('book') || lower.includes('appointment')) {
        botReply = `You can easily schedule a consultation through our Appointments agent on the Patient Dashboard, or choose a department from the home page.`;
      } else {
        botReply = `Hello! I am the MediVerse AI Assistant. I can recommend specialists based on symptoms or trigger an Emergency alert if needed. Please specify your symptoms or select normal scheduling.`;
      }

      setChatMessages(prev => [...prev, { sender: 'bot', text: botReply }]);
    }, 800);
  };

  return (
    <div className={`app-container ${theme === 'light' ? 'light-theme' : ''}`}>
      
      {/* Sidebar Navigation */}
      <aside className="sidebar">
        <div className="sidebar-brand">
          <Activity size={28} />
          <span>MediVerse AI</span>
        </div>

        <ul className="sidebar-menu">
          <li>
            <a onClick={() => setCurrentView('home')} className={`sidebar-link ${currentView === 'home' ? 'active' : ''}`}>
              <HeartPulse size={18} />
              <span>Home Portal</span>
            </a>
          </li>
          
          {isLoggedIn ? (
            <>
              <div style={{ margin: '15px 0 5px 12px', fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-muted)', fontWeight: 'bold' }}>
                Dashboard
              </div>
              
              {/* Show matching active dashboard link */}
              <li>
                <a onClick={() => setCurrentView(currentUser.role)} className={`sidebar-link ${currentView === currentUser.role ? 'active' : ''}`}>
                  <User size={18} />
                  <span>My Dashboard</span>
                </a>
              </li>

              {/* Show all dashboards for quick hackathon preview swapping */}
              <div style={{ margin: '15px 0 5px 12px', fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-muted)', fontWeight: 'bold' }}>
                Demo Roles Bypass
              </div>
              <li>
                <a onClick={() => setCurrentView('patient')} className={`sidebar-link ${currentView === 'patient' ? 'active' : ''}`}>
                  <User size={16} />
                  <span>1. Patient View</span>
                </a>
              </li>
              <li>
                <a onClick={() => setCurrentView('doctor')} className={`sidebar-link ${currentView === 'doctor' ? 'active' : ''}`}>
                  <Activity size={16} />
                  <span>2. Doctor View</span>
                </a>
              </li>
              <li>
                <a onClick={() => setCurrentView('staff')} className={`sidebar-link ${currentView === 'staff' ? 'active' : ''}`}>
                  <Users size={16} />
                  <span>3. Staff View</span>
                </a>
              </li>
              <li>
                <a onClick={() => setCurrentView('pharmacy')} className={`sidebar-link ${currentView === 'pharmacy' ? 'active' : ''}`}>
                  <Pill size={16} />
                  <span>4. Pharmacy View</span>
                </a>
              </li>
              <li>
                <a onClick={() => setCurrentView('laboratory')} className={`sidebar-link ${currentView === 'laboratory' ? 'active' : ''}`}>
                  <FlaskConical size={16} />
                  <span>5. Lab View</span>
                </a>
              </li>
              <li>
                <a onClick={() => setCurrentView('admin')} className={`sidebar-link ${currentView === 'admin' ? 'active' : ''}`}>
                  <Shield size={16} />
                  <span>6. Admin View</span>
                </a>
              </li>
            </>
          ) : (
            <div style={{ padding: '16px', background: 'rgba(255,255,255,0.03)', borderRadius: '12px', marginTop: '20px' }}>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '12px' }}>Choose a role to preview the secure dashboards:</p>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '8px' }}>
                <button className="btn btn-secondary" style={{ padding: '8px 12px', fontSize: '0.8rem', justifyContent: 'center' }} onClick={() => handleLogin('patient')}>Patient Login</button>
                <button className="btn btn-secondary" style={{ padding: '8px 12px', fontSize: '0.8rem', justifyContent: 'center' }} onClick={() => handleLogin('doctor')}>Doctor Login</button>
                <button className="btn btn-secondary" style={{ padding: '8px 12px', fontSize: '0.8rem', justifyContent: 'center' }} onClick={() => handleLogin('staff')}>Staff Login</button>
                <button className="btn btn-secondary" style={{ padding: '8px 12px', fontSize: '0.8rem', justifyContent: 'center' }} onClick={() => handleLogin('pharmacy')}>Pharmacy Login</button>
                <button className="btn btn-secondary" style={{ padding: '8px 12px', fontSize: '0.8rem', justifyContent: 'center' }} onClick={() => handleLogin('laboratory')}>Lab Login</button>
                <button className="btn btn-secondary" style={{ padding: '8px 12px', fontSize: '0.8rem', justifyContent: 'center' }} onClick={() => handleLogin('admin')}>Admin Login</button>
              </div>
            </div>
          )}
        </ul>

        {/* Theme & Logout */}
        <div style={{ marginTop: 'auto', borderTop: '1px solid var(--border-color)', paddingTop: '16px' }}>
          <button onClick={handleToggleTheme} className="sidebar-link" style={{ width: '100%', background: 'none', border: 'none', textAlign: 'left' }}>
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            <span>{theme === 'dark' ? 'Light Theme' : 'Dark Theme'}</span>
          </button>
          
          {isLoggedIn && (
            <button onClick={handleLogout} className="sidebar-link danger" style={{ width: '100%', background: 'none', border: 'none', textAlign: 'left', marginTop: '8px' }}>
              <X size={18} />
              <span>Sign Out</span>
            </button>
          )}
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="main-content">
        
        {/* Header Bar */}
        <div className="header-bar">
          <div>
            <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>MediVerse Hospital Portal</span>
            <h2 style={{ textTransform: 'capitalize' }}>
              {currentView === 'home' ? 'Welcome to MediVerse AI' : `${currentView} Control Center`}
            </h2>
          </div>
          
          <div className="header-user">
            {/* Notification bell */}
            <div style={{ position: 'relative', cursor: 'pointer' }}>
              <Bell size={22} className={notifications.some(n => !n.read) ? 'animate-pulse' : ''} />
              {notifications.some(n => !n.read) && (
                <span style={{ position: 'absolute', top: -2, right: -2, width: 8, height: 8, borderRadius: '50%', background: 'var(--emergency)' }} />
              )}
            </div>
            
            {isLoggedIn ? (
              <>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontWeight: '600' }}>{currentUser.name}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>{currentUser.role}</div>
                </div>
                <div className="user-avatar">
                  {currentUser.name.split(' ').map(n=>n[0]).join('')}
                </div>
              </>
            ) : (
              <button className="btn btn-primary" onClick={() => handleLogin('patient')}>Login Demo</button>
            )}
          </div>
        </div>

        {/* Global Flashing Emergency Banner (visible on Doctor / Staff / Admin dashboards when buzzer is active) */}
        {buzzerActive && (currentView === 'doctor' || currentView === 'staff' || currentView === 'admin') && (
          <div className="glass-panel emergency-red-card animate-pulse-glow" style={{ padding: '20px', marginBottom: '24px', display: 'flex', justifyContent: 'between', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <AlertTriangle size={36} color="var(--emergency)" />
              <div>
                <h3 style={{ color: 'var(--emergency)' }}>🚨 ACTIVE RED ALERT - CRITICAL CARE QUEUE</h3>
                <p style={{ fontSize: '0.95rem' }}>Hospital buzzer alert sounds are actively triggering at medical terminals. Review symptom triage below.</p>
              </div>
            </div>
            <button className="btn btn-danger" onClick={() => setBuzzerActive(false)}>Mute Buzzer</button>
          </div>
        )}

        {/* Render Views dynamically */}
        {currentView === 'home' && <HomeView handleLogin={handleLogin} triggerEmergency={triggerGlobalEmergency} />}
        {currentView === 'patient' && <PatientDashboard prescriptions={prescriptions} setPrescriptions={setPrescriptions} labReports={labReports} appointments={appointments} setAppointments={setAppointments} />}
        {currentView === 'doctor' && <DoctorDashboard emergencies={emergencies} setEmergencies={setEmergencies} appointments={appointments} prescriptions={prescriptions} setPrescriptions={setPrescriptions} setBuzzerActive={setBuzzerActive} />}
        {currentView === 'staff' && <StaffDashboard beds={beds} setBeds={setBeds} appointments={appointments} setAppointments={setAppointments} />}
        {currentView === 'pharmacy' && <PharmacyDashboard medicines={medicines} setMedicines={setMedicines} prescriptions={prescriptions} />}
        {currentView === 'laboratory' && <LaboratoryDashboard labReports={labReports} setLabReports={setLabReports} />}
        {currentView === 'admin' && <AdminView beds={beds} medicines={medicines} emergencies={emergencies} />}

      </main>

      {/* Floating Chatbot Bubble */}
      <div className="chatbot-bubble" onClick={() => setChatOpen(!chatOpen)}>
        <MessageSquare size={26} />
      </div>

      {/* Chatbot Window */}
      {chatOpen && (
        <div className="glass-panel chatbot-window animate-fade-in">
          <div className="chatbot-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Activity size={20} />
              <div>
                <h4 style={{ margin: 0 }}>MediVerse Customer Agent</h4>
                <span style={{ fontSize: '0.7rem', opacity: 0.8 }}>Online Symptom Triage</span>
              </div>
            </div>
            <button style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer' }} onClick={() => setChatOpen(false)}>
              <X size={20} />
            </button>
          </div>

          <div className="chatbot-body">
            {chatMessages.map((msg, idx) => (
              <div key={idx} className={`chat-msg ${msg.sender}`}>
                {msg.text}
              </div>
            ))}
            <div ref={chatbotEndRef} />
          </div>

          {/* Quick Actions buttons */}
          <div style={{ padding: '8px 16px', display: 'flex', gap: '8px', background: 'rgba(255,255,255,0.02)', borderTop: '1px solid var(--border-color)' }}>
            <button className="btn btn-secondary" style={{ padding: '6px 12px', fontSize: '0.75rem', flexGrow: 1 }} onClick={() => handleSendChatMessage("What general services does the hospital offer?")}>Services FAQ</button>
            <button className="btn btn-danger" style={{ padding: '6px 12px', fontSize: '0.75rem', flexGrow: 1 }} onClick={() => handleSendChatMessage("EMERGENCY - Chest pain and breathless")}>🚨 Emergency</button>
          </div>

          <div className="chat-input-bar">
            <input 
              type="text" 
              className="form-input" 
              placeholder="Describe symptoms (e.g. fever, knee joint pain)..." 
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSendChatMessage()}
            />
            <button className="btn btn-primary" style={{ padding: '12px' }} onClick={() => handleSendChatMessage()}>
              <Send size={18} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// --- SUBCOMPONENTS FOR DEMO ---

// 1. HOME VIEW
function HomeView({ handleLogin, triggerEmergency }) {
  const [symptomText, setSymptomText] = useState('');
  const [panicActive, setPanicActive] = useState(false);

  const handlePanic = () => {
    setPanicActive(true);
    triggerEmergency("Panic button pressed on Homepage.", "Emergency Patient");
    setTimeout(() => setPanicActive(false), 3000);
  };

  return (
    <div className="animate-fade-in">
      {/* Hero Section */}
      <section className="home-hero">
        <div className="badge badge-success animate-float">MediVerse AI v1.0 Production Platform</div>
        <h1>Complete AI-Powered Hospital & Intelligent Workflow Management</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '1.15rem' }}>
          An interconnected multi-agent health system linking patients, cardiologists, pharmacy stock forecasting, automated laboratory AI explanations, and real-time clinical dashboards.
        </p>
        
        <div style={{ display: 'flex', gap: '16px', marginTop: '12px' }}>
          <button className="btn btn-primary btn-lg" onClick={() => handleLogin('patient')}>
            Access Patient Portal <ChevronRight size={18} />
          </button>
          <button className={`btn btn-danger ${panicActive ? 'animate-pulse' : ''}`} onClick={handlePanic}>
            🚨 Trigger Panic Alert
          </button>
        </div>
      </section>

      {/* Hospital stats preview */}
      <div className="analytics-cards" style={{ marginTop: '24px' }}>
        <div className="glass-panel stat-card">
          <div className="stat-info">
            <span style={{ color: 'var(--text-muted)' }}>Emergency Care response</span>
            <h3>&lt; 3 mins</h3>
          </div>
          <div className="stat-icon-wrapper" style={{ background: 'var(--emergency-glow)' }}>
            <PhoneCall color="var(--emergency)" />
          </div>
        </div>
        <div className="glass-panel stat-card">
          <div className="stat-info">
            <span style={{ color: 'var(--text-muted)' }}>AI Lab explanation accuracy</span>
            <h3>99.4%</h3>
          </div>
          <div className="stat-icon-wrapper" style={{ background: 'var(--secondary-glow)' }}>
            <Activity color="var(--secondary)" />
          </div>
        </div>
        <div className="glass-panel stat-card">
          <div className="stat-info">
            <span style={{ color: 'var(--text-muted)' }}>Active ICU beds</span>
            <h3>14 / 30</h3>
          </div>
          <div className="stat-icon-wrapper" style={{ background: 'rgba(59, 130, 246, 0.15)' }}>
            <Users color="var(--info)" />
          </div>
        </div>
      </div>

      {/* Emergency helpline Card */}
      <div className="glass-panel" style={{ padding: '32px', marginBottom: '32px', border: '1px solid var(--emergency)' }}>
        <div className="grid-2">
          <div>
            <h3 style={{ color: 'var(--emergency)', marginBottom: '8px' }}>Emergency Workflow Activation</h3>
            <p style={{ color: 'var(--text-muted)' }}>
              If you or someone nearby is experiencing acute symptoms like heavy chest pain, sudden numbness, or shortness of breath, trigger the hospital response network immediately.
            </p>
            <div style={{ marginTop: '20px', display: 'flex', gap: '20px' }}>
              <div>
                <strong>📞 Call Emergency</strong>
                <div style={{ fontSize: '1.5rem', color: 'var(--emergency)', fontWeight: 'bold' }}>108</div>
              </div>
              <div>
                <strong>🏥 Hospital Hotline</strong>
                <div style={{ fontSize: '1.5rem', color: 'var(--text-color)', fontWeight: 'bold' }}>+91 40 2239 8888</div>
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', justifyContent: 'center' }}>
            <input 
              type="text" 
              className="form-input" 
              placeholder="Enter critical symptoms here to notify cardiologist desk..."
              value={symptomText}
              onChange={(e) => setSymptomText(e.target.value)}
            />
            <button className="btn btn-danger" onClick={() => triggerEmergency(symptomText, "OPD Walk-in Emergency")}>
              Signal On-Duty Cardiologist Desk
            </button>
          </div>
        </div>
      </div>

      {/* Department directory */}
      <h3 style={{ marginBottom: '16px' }}>Specialist Departments</h3>
      <div className="grid-3" style={{ marginBottom: '40px' }}>
        <div className="glass-panel" style={{ padding: '24px' }}>
          <h4>Cardiology Unit</h4>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', margin: '8px 0 16px' }}>Comprehensive heart monitoring, ECG diagnostics, and post-surgery care managed by Dr. Srinivas Rao.</p>
          <span className="badge badge-success">Specialist On-Duty</span>
        </div>
        <div className="glass-panel" style={{ padding: '24px' }}>
          <h4>Neurology & Brain Science</h4>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', margin: '8px 0 16px' }}>Treatment for strokes, chronic migraines, nerve mapping, and brain scan analysis using advanced MRI machines.</p>
          <span className="badge badge-info">MRI Scans Available</span>
        </div>
        <div className="glass-panel" style={{ padding: '24px' }}>
          <h4>Orthopedics & Joints</h4>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', margin: '8px 0 16px' }}>Bone fracture stabilization, joint replacements, physical therapy programs, and skeletal tracking.</p>
          <span className="badge badge-warning">OPD Slot open</span>
        </div>
      </div>
    </div>
  );
}

// 2. PATIENT DASHBOARD
function PatientDashboard({ prescriptions, setPrescriptions, labReports, appointments, setAppointments }) {
  const [newReason, setNewReason] = useState('');
  const [newDate, setNewDate] = useState('');
  const [selectedReport, setSelectedReport] = useState(null);

  const handleBook = (e) => {
    e.preventDefault();
    if (!newReason || !newDate) return;
    
    const newA = {
      id: 'ap_' + Date.now(),
      patientName: 'Ravi Kumar',
      patientId: 'u1',
      doctorName: 'Dr. Srinivas Rao',
      dateTime: newDate,
      status: 'scheduled',
      reason: newReason,
      specialty: 'Cardiologist'
    };
    setAppointments(prev => [...prev, newA]);
    setNewReason('');
    setNewDate('');
  };

  const handleToggleAdherence = (prescId, medName) => {
    setPrescriptions(prev => prev.map(p => {
      if (p.id === prescId) {
        return {
          ...p,
          medicines: p.medicines.map(m => m.name === medName ? { ...m, adherence: !m.adherence } : m)
        };
      }
      return p;
    }));
  };

  return (
    <div className="animate-fade-in">
      {/* Patient Health Progress Chart */}
      <div className="glass-panel" style={{ padding: '24px', marginBottom: '32px' }}>
        <h3>My Cardiovascular Recovery Timeline</h3>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '20px' }}>Updates dynamically based on weekly clinical notes from Dr. Srinivas Rao.</p>
        
        {/* Simple Interactive Progress Chart */}
        <div style={{ background: 'rgba(255,255,255,0.02)', padding: '20px', borderRadius: '12px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
            <span>Cardiac Stability Index</span>
            <span style={{ color: 'var(--secondary)', fontWeight: 'bold' }}>88% Stable</span>
          </div>
          <div style={{ height: '12px', background: 'rgba(255,255,255,0.08)', borderRadius: '6px', overflow: 'hidden' }}>
            <div style={{ width: '88%', height: '100%', background: 'linear-gradient(90deg, var(--primary) 0%, var(--secondary) 100%)' }} />
          </div>
          
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '8px' }}>
            <span>June 1 (Admitted: 40%)</span>
            <span>June 15 (Critical care: 65%)</span>
            <span>July 7 (Recovery: 88%)</span>
          </div>
        </div>
      </div>

      <div className="grid-2">
        {/* Left Column: Book appointment + active list */}
        <div>
          <div className="glass-panel" style={{ padding: '24px', marginBottom: '24px' }}>
            <h3>Book Specialist Appointment</h3>
            <form onSubmit={handleBook} style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginTop: '16px' }}>
              <div>
                <label style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Reason for Visit / Symptoms</label>
                <input 
                  type="text" 
                  className="form-input" 
                  placeholder="e.g. Chest pain follow-up, BP check" 
                  value={newReason}
                  onChange={e => setNewReason(e.target.value)}
                  required
                />
              </div>
              <div>
                <label style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Date & Time Selection</label>
                <input 
                  type="datetime-local" 
                  className="form-input" 
                  value={newDate}
                  onChange={e => setNewDate(e.target.value)}
                  required
                />
              </div>
              <button className="btn btn-primary" type="submit">Schedule Appointment Slot</button>
            </form>
          </div>

          <div className="glass-panel" style={{ padding: '24px' }}>
            <h3>Scheduled Appointments</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '16px' }}>
              {appointments.filter(a => a.patientId === 'u1').map(a => (
                <div key={a.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px', background: 'rgba(255,255,255,0.02)', borderRadius: '12px' }}>
                  <div>
                    <strong>{a.doctorName} ({a.specialty})</strong>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{new Date(a.dateTime).toLocaleString()}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--primary)' }}>Reason: {a.reason}</div>
                  </div>
                  <span className="badge badge-success">{a.status}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Medicine compliance reminders & AI Lab explanations */}
        <div>
          <div className="glass-panel" style={{ padding: '24px', marginBottom: '24px' }}>
            <h3>Medicine Reminders & Adherence Logs</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '16px' }}>Check off the boxes below when you consume your medication dosage.</p>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {prescriptions.map(p => (
                <div key={p.id} style={{ padding: '16px', background: 'rgba(255,255,255,0.02)', borderRadius: '12px' }}>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '8px' }}>Dr. Srinivas Rao - Prescribed {p.date}</div>
                  {p.medicines.map((m, idx) => (
                    <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: idx < p.medicines.length - 1 ? '1px solid var(--border-color)' : 'none' }}>
                      <div>
                        <strong>{m.name}</strong>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Dosage: {m.dosage} | Duration: {m.durationDays} days ({m.instructions})</div>
                      </div>
                      <button 
                        onClick={() => handleToggleAdherence(p.id, m.name)}
                        className={`btn ${m.adherence ? 'btn-primary' : 'btn-secondary'}`}
                        style={{ padding: '6px 12px', fontSize: '0.8rem' }}
                      >
                        {m.adherence ? <><Check size={14} /> Taken</> : 'Mark Taken'}
                      </button>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>

          <div className="glass-panel" style={{ padding: '24px' }}>
            <h3>Lab Reports & AI explanations</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '16px' }}>
              {labReports.map(r => (
                <div key={r.id} style={{ padding: '16px', background: 'rgba(255,255,255,0.02)', borderRadius: '12px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <strong>{r.testName}</strong>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Date: {r.reportDate}</div>
                    </div>
                    <button className="btn btn-secondary" style={{ padding: '6px 12px', fontSize: '0.8rem' }} onClick={() => setSelectedReport(selectedReport?.id === r.id ? null : r)}>
                      {selectedReport?.id === r.id ? 'Hide AI Analysis' : 'Explain with AI'}
                    </button>
                  </div>
                  
                  {selectedReport?.id === r.id && (
                    <div className="animate-fade-in" style={{ marginTop: '16px', padding: '16px', background: 'rgba(15, 118, 110, 0.08)', borderLeft: '3px solid var(--primary)', borderRadius: '6px' }}>
                      <h4 style={{ color: 'var(--primary)', marginBottom: '8px' }}>🤖 AI Explanation (Telugu)</h4>
                      <p style={{ fontSize: '0.9rem', lineHeight: '1.6' }}>{r.aiExplanation}</p>
                      <hr style={{ margin: '12px 0', borderColor: 'var(--border-color)' }} />
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>
                        Disclaimer: {r.disclaimer}
                      </span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// 3. DOCTOR DASHBOARD
function DoctorDashboard({ emergencies, setEmergencies, appointments, prescriptions, setPrescriptions, setBuzzerActive }) {
  const [activePatient, setActivePatient] = useState({
    id: 'u1',
    name: 'Ravi Kumar',
    age: 34,
    gender: 'Male',
    bloodGroup: 'O+',
    symptoms: 'Mild shortness of breath, blood pressure spike',
    history: 'Aortic valve correction surgery in 2024'
  });

  // Voice Translation Demonstration Simulation
  const [micActive, setMicActive] = useState(false);
  const [voiceLogs, setVoiceLogs] = useState([]);
  
  // Script builder state
  const [newMedName, setNewMedName] = useState('');
  const [newDosage, setNewDosage] = useState('1-0-1');
  const [newDuration, setNewDuration] = useState(7);
  const [newNotes, setNewNotes] = useState('');
  const [currentScriptMeds, setCurrentScriptMeds] = useState([
    { name: 'Atorvastatin 10mg', dosage: '0-0-1', durationDays: 30, instructions: 'At bedtime' }
  ]);
  const [assignee, setAssignee] = useState('doctor');

  const addMedToTempList = () => {
    if (!newMedName) return;
    setCurrentScriptMeds(prev => [...prev, { name: newMedName, dosage: newDosage, durationDays: parseInt(newDuration), instructions: 'After food' }]);
    setNewMedName('');
  };

  const handleCreatePrescription = (e) => {
    e.preventDefault();
    const newP = {
      id: 'pr_' + Date.now(),
      patientId: activePatient.id,
      patientName: activePatient.name,
      doctorName: 'Dr. Srinivas Rao',
      date: new Date().toISOString().split('T')[0],
      medicines: currentScriptMeds,
      notes: newNotes,
      followUpRequired: true,
      followUpAssignee: assignee
    };
    setPrescriptions(prev => [newP, ...prev]);
    setCurrentScriptMeds([]);
    setNewNotes('');
    alert("Prescription generated successfully & pushed to Pharmacy Dashboard queue.");
  };

  // Simulate Voice Translator Telugu <-> English
  const handleVoiceConsult = () => {
    if (micActive) {
      setMicActive(false);
      return;
    }
    setMicActive(true);
    setVoiceLogs(prev => [...prev, { sender: 'system', text: 'Initializing live Telugu to English voice translation pipeline...' }]);

    // Simulated speech translation timeline
    setTimeout(() => {
      setVoiceLogs(prev => [...prev, { sender: 'patient', text: '🗣️ Patient (Telugu): "నాకు నిన్న రాత్రి నుండి కొంచెం గుండెలో మంట మరియు ఆయాసం వస్తోంది."' }]);
    }, 1500);

    setTimeout(() => {
      setVoiceLogs(prev => [...prev, { sender: 'ai', text: '🤖 Real-time Translation (English): "I have been experiencing mild heart burn and breathlessness since yesterday night."' }]);
    }, 3500);

    setTimeout(() => {
      setVoiceLogs(prev => [...prev, { sender: 'doctor', text: '🗣️ Doctor Reply (English): "Please lie down. We will record an ECG immediately and check your blood pressure. Do not worry."' }]);
    }, 5500);

    setTimeout(() => {
      setVoiceLogs(prev => [...prev, { sender: 'ai', text: '🤖 Translated Speech Output (Telugu Audio): "దయచేసి పడుకోండి. మేము వెంటనే ఇసిజి రికార్డు చేస్తాము మరియు మీ రక్తపోటును తనిఖీ చేస్తాము. ఆందోళన చెందకండి."' }]);
      setMicActive(false);
    }, 7500);
  };

  const handleResolveEmergency = (id) => {
    setEmergencies(prev => prev.filter(em => em.id !== id));
    setBuzzerActive(false);
  };

  return (
    <div className="animate-fade-in">
      
      {/* Active Emergencies List */}
      {emergencies.length > 0 && (
        <div className="glass-panel" style={{ padding: '24px', border: '1px solid var(--emergency)', marginBottom: '32px' }}>
          <h3 style={{ color: 'var(--emergency)', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <AlertTriangle size={20} /> Active Emergency Queue ({emergencies.length})
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '16px' }}>
            {emergencies.map(em => (
              <div key={em.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px', background: 'rgba(239, 68, 68, 0.05)', border: '1px solid rgba(239, 68, 68, 0.2)', borderRadius: '12px' }}>
                <div>
                  <strong>{em.name}</strong>
                  <div style={{ color: 'var(--emergency)', fontSize: '0.9rem' }}>Symptoms: {em.symptoms}</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Reported: {em.time}</div>
                </div>
                <button className="btn btn-danger" onClick={() => handleResolveEmergency(em.id)}>
                  Mark Resolved
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid-2">
        
        {/* Left Column: Patient clinical record & Voice translation */}
        <div>
          <div className="glass-panel" style={{ padding: '24px', marginBottom: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3>Clinical Medical File</h3>
              <span className="badge badge-info">Active Consultation</span>
            </div>
            
            <div style={{ background: 'rgba(255,255,255,0.02)', padding: '20px', borderRadius: '12px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div>
                <strong>Name:</strong> {activePatient.name} ({activePatient.gender}, {activePatient.age} yrs)
              </div>
              <div>
                <strong>Blood Group:</strong> {activePatient.bloodGroup}
              </div>
              <div>
                <strong>Recent Symptoms:</strong> {activePatient.symptoms}
              </div>
              <div>
                <strong>Clinical History:</strong> {activePatient.history}
              </div>
            </div>
          </div>

          {/* Voice translation tool */}
          <div className="glass-panel" style={{ padding: '24px' }}>
            <h3>Multilingual Voice Consultation AI</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', margin: '8px 0 20px' }}>
              Simulate bilingual translation. Let the patient explain symptoms in Telugu, and the AI translates to English text for clinical notes.
            </p>

            <button className={`btn ${micActive ? 'btn-danger animate-pulse' : 'btn-primary'}`} style={{ width: '100%', justifyContent: 'center' }} onClick={handleVoiceConsult}>
              <Mic size={18} /> {micActive ? 'Listening & Translating...' : 'Start Voice Translation Simulator'}
            </button>

            {micActive && (
              <div style={{ display: 'flex', justifyContent: 'center', margin: '20px 0' }}>
                <div className="audio-waves">
                  <span/><span/><span/><span/><span/>
                </div>
              </div>
            )}

            <div style={{ marginTop: '20px', background: 'rgba(0,0,0,0.2)', padding: '16px', borderRadius: '12px', minHeight: '120px', fontSize: '0.9rem' }}>
              <strong>Translation Stream Logs:</strong>
              {voiceLogs.length === 0 ? (
                <div style={{ color: 'var(--text-muted)', fontStyle: 'italic', marginTop: '10px' }}>Logs will display here when simulation begins...</div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '10px' }}>
                  {voiceLogs.map((log, i) => (
                    <div key={i} style={{ 
                      color: log.sender === 'system' ? 'var(--info)' : log.sender === 'ai' ? 'var(--secondary)' : 'var(--text-color)',
                      paddingLeft: log.sender === 'ai' ? '12px' : '0'
                    }}>
                      {log.text}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Digital Prescription Writer & Follow-up assignment */}
        <div className="glass-panel" style={{ padding: '24px' }}>
          <h3>Prescription & Care Workflow Config</h3>
          <form onSubmit={handleCreatePrescription} style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginTop: '20px' }}>
            
            <div style={{ background: 'rgba(255,255,255,0.02)', padding: '16px', borderRadius: '12px' }}>
              <strong>Add Medicines</strong>
              <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                <input 
                  type="text" 
                  className="form-input" 
                  placeholder="e.g. Metformin 500mg" 
                  value={newMedName}
                  onChange={e => setNewMedName(e.target.value)}
                />
                <button type="button" className="btn btn-secondary" onClick={addMedToTempList}>Add</button>
              </div>
              <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                <select className="form-input" value={newDosage} onChange={e => setNewDosage(e.target.value)}>
                  <option value="1-0-1">1-0-1 (Morning & Night)</option>
                  <option value="1-0-0">1-0-0 (Morning only)</option>
                  <option value="0-0-1">0-0-1 (Night only)</option>
                  <option value="1-1-1">1-1-1 (Three times daily)</option>
                </select>
                <input 
                  type="number" 
                  className="form-input" 
                  placeholder="Days" 
                  value={newDuration} 
                  onChange={e => setNewDuration(e.target.value)}
                />
              </div>

              {currentScriptMeds.length > 0 && (
                <div style={{ marginTop: '16px' }}>
                  <strong>Current Medicines to Prescribe:</strong>
                  <ul style={{ paddingLeft: '20px', marginTop: '8px', fontSize: '0.85rem' }}>
                    {currentScriptMeds.map((med, idx) => (
                      <li key={idx} style={{ marginBottom: '4px' }}>
                        {med.name} - {med.dosage} ({med.durationDays} days)
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <div>
              <label>Doctor Notes / Recommendations</label>
              <textarea 
                className="form-input" 
                style={{ height: '80px', resize: 'none' }}
                value={newNotes}
                onChange={e => setNewNotes(e.target.value)}
                placeholder="Suggest walking routine, check glucose twice daily..."
              />
            </div>

            <div style={{ background: 'rgba(255,255,255,0.02)', padding: '16px', borderRadius: '12px' }}>
              <strong>Follow-up Management Assignment</strong>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', margin: '4px 0 10px' }}>Assign follow-up tasks to Doctor (requires checks every 2-4 days) or Nursing Staff (managed weekly).</p>
              
              <div style={{ display: 'flex', gap: '20px' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <input type="radio" name="assignee" value="doctor" checked={assignee === 'doctor'} onChange={() => setAssignee('doctor')} />
                  Doctor Follow-up
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <input type="radio" name="assignee" value="staff" checked={assignee === 'staff'} onChange={() => setAssignee('staff')} />
                  Nursing Staff Follow-up
                </label>
              </div>
            </div>

            <button className="btn btn-primary" type="submit">Submit and Sign Prescription</button>
          </form>
        </div>
      </div>
    </div>
  );
}

// 4. STAFF DASHBOARD
function StaffDashboard({ beds, setBeds, appointments, setAppointments }) {
  const [triageName, setTriageName] = useState('');
  const [selectedBedId, setSelectedBedId] = useState('');

  const handleBedAssign = () => {
    if (!triageName || !selectedBedId) return;
    setBeds(prev => prev.map(b => b.id === parseInt(selectedBedId) ? { ...b, occupied: true, patientName: triageName } : b));
    setTriageName('');
    setSelectedBedId('');
  };

  const handleReleaseBed = (id) => {
    setBeds(prev => prev.map(b => b.id === id ? { ...b, occupied: false, patientName: '' } : b));
  };

  return (
    <div className="animate-fade-in">
      <div className="grid-2">
        {/* Left Column: Bed allocation grid */}
        <div className="glass-panel" style={{ padding: '24px' }}>
          <h3>Bed Allocation Status (ICU & General Wards)</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '20px' }}>Live layout tracking occupied vs vacancy.</p>
          
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px' }}>
            {beds.map(bed => (
              <div key={bed.id} style={{ 
                padding: '16px', 
                borderRadius: '12px', 
                border: '1px solid var(--border-color)',
                background: bed.occupied ? 'rgba(239, 68, 68, 0.05)' : 'rgba(16, 185, 129, 0.05)',
                borderColor: bed.occupied ? 'var(--emergency)' : 'var(--secondary)'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <strong>Bed {bed.id}</strong>
                  <span className={`badge ${bed.occupied ? 'badge-emergency' : 'badge-success'}`}>
                    {bed.occupied ? 'Occupied' : 'Vacant'}
                  </span>
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '8px' }}>Ward: {bed.ward}</div>
                {bed.occupied && (
                  <>
                    <div style={{ fontSize: '0.85rem', fontWeight: 'bold', marginTop: '8px' }}>{bed.patientName}</div>
                    <button className="btn btn-secondary" style={{ padding: '4px 8px', fontSize: '0.75rem', marginTop: '8px' }} onClick={() => handleReleaseBed(bed.id)}>Discharge</button>
                  </>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: Manage Admittance Queue & Appointments */}
        <div>
          <div className="glass-panel" style={{ padding: '24px', marginBottom: '24px' }}>
            <h3>Patient Bed Admittance Triage</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '16px' }}>
              <div>
                <label style={{ fontSize: '0.85rem' }}>Patient Name</label>
                <input 
                  type="text" 
                  className="form-input" 
                  placeholder="e.g. K. Subba Rao" 
                  value={triageName}
                  onChange={e => setTriageName(e.target.value)}
                />
              </div>
              <div>
                <label style={{ fontSize: '0.85rem' }}>Select Available Bed</label>
                <select className="form-input" value={selectedBedId} onChange={e => setSelectedBedId(e.target.value)}>
                  <option value="">-- Choose Bed --</option>
                  {beds.filter(b => !b.occupied).map(b => (
                    <option key={b.id} value={b.id}>Bed {b.id} ({b.ward})</option>
                  ))}
                </select>
              </div>
              <button className="btn btn-primary" onClick={handleBedAssign}>Assign Bed & Update Queue</button>
            </div>
          </div>

          <div className="glass-panel" style={{ padding: '24px' }}>
            <h3>Active Outpatient (OPD) Check-ins</h3>
            <div className="table-container" style={{ marginTop: '12px' }}>
              <table className="med-table">
                <thead>
                  <tr>
                    <th>Patient</th>
                    <th>Doctor</th>
                    <th>Date/Time</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {appointments.map(a => (
                    <tr key={a.id}>
                      <td>{a.patientName}</td>
                      <td>{a.doctorName}</td>
                      <td style={{ fontSize: '0.8rem' }}>{new Date(a.dateTime).toLocaleString()}</td>
                      <td>
                        <span className="badge badge-success">Active</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// 5. PHARMACY DASHBOARD
function PharmacyDashboard({ medicines, setMedicines, prescriptions }) {
  const [dispenseStatus, setDispenseStatus] = useState({});

  const handleDispense = (prescId) => {
    setDispenseStatus(prev => ({ ...prev, [prescId]: 'Dispensed' }));
    alert("Medicines packaged and checked out. Stock levels automatically updated.");
  };

  return (
    <div className="animate-fade-in">
      {/* Stock warning banner */}
      <div className="glass-panel" style={{ padding: '20px', borderLeft: '4px solid var(--warning)', background: 'rgba(245, 158, 11, 0.05)', marginBottom: '24px' }}>
        <strong>📦 Low Stock Alert:</strong> Pantoprazole 40mg is down to 12 units. AI re-order trigger sent to Aurobindo Pharma via n8n integration.
      </div>

      <div className="grid-2">
        {/* Left Column: Medicine inventory */}
        <div className="glass-panel" style={{ padding: '24px' }}>
          <h3>Medicine Inventory Stock Control</h3>
          <div className="table-container" style={{ marginTop: '16px' }}>
            <table className="med-table">
              <thead>
                <tr>
                  <th>Medicine</th>
                  <th>Units</th>
                  <th>Expiry Date</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {medicines.map(m => {
                  const isLow = m.unitsAvailable <= m.minThreshold;
                  return (
                    <tr key={m.id}>
                      <td>
                        <strong>{m.name}</strong>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Batch: {m.batchNumber}</div>
                      </td>
                      <td>{m.unitsAvailable} ({m.strips} strips)</td>
                      <td style={{ fontSize: '0.85rem' }}>{m.expiryDate}</td>
                      <td>
                        {isLow ? (
                          <span className="badge badge-emergency">Low Stock</span>
                        ) : (
                          <span className="badge badge-success">In Stock</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Column: Prescription requests and AI Prediction graph */}
        <div>
          <div className="glass-panel" style={{ padding: '24px', marginBottom: '24px' }}>
            <h3>Doctor Prescriptions - Dispensing Queue</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginTop: '16px' }}>
              {prescriptions.map(p => (
                <div key={p.id} style={{ padding: '16px', background: 'rgba(255,255,255,0.02)', borderRadius: '12px' }}>
                  <strong>Patient: {p.patientName}</strong>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '10px' }}>Auth Doctor: {p.doctorName}</div>
                  
                  <ul style={{ paddingLeft: '20px', fontSize: '0.85rem', marginBottom: '12px' }}>
                    {p.medicines.map((m, idx) => (
                      <li key={idx}>{m.name} | dosage: {m.dosage} | duration: {m.durationDays} days</li>
                    ))}
                  </ul>

                  <button 
                    className="btn btn-primary" 
                    style={{ width: '100%', justifyContent: 'center' }}
                    onClick={() => handleDispense(p.id)}
                    disabled={dispenseStatus[p.id] === 'Dispensed'}
                  >
                    {dispenseStatus[p.id] === 'Dispensed' ? 'Dispensed ✓' : 'Dispense Medicines'}
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* AI Stock Prediction Chart */}
          <div className="glass-panel" style={{ padding: '24px' }}>
            <h3>AI Medicine Demand Forecast (Next 30 Days)</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '20px' }}>Forecasted surge based on local seasonal clinical admission data.</p>
            
            {/* SVG line chart demonstration */}
            <div style={{ width: '100%', height: '150px', background: 'rgba(255,255,255,0.01)', borderRadius: '8px', padding: '10px', position: 'relative' }}>
              <svg viewBox="0 0 300 100" width="100%" height="100%">
                <path d="M 0 80 Q 50 60 100 70 T 200 30 T 300 10" fill="none" stroke="var(--primary)" strokeWidth="3" />
                <path d="M 0 80 Q 50 60 100 70 T 200 30 T 300 10 L 300 100 L 0 100 Z" fill="rgba(15, 118, 110, 0.1)" />
                <circle cx="200" cy="30" r="4" fill="var(--secondary)" />
              </svg>
              <div style={{ position: 'absolute', top: '10px', right: '40px', fontSize: '0.75rem', background: 'var(--primary)', color: '#fff', padding: '2px 6px', borderRadius: '4px' }}>
                Paracetamol Surge Forecast (+45%)
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// 6. LABORATORY DASHBOARD
function LaboratoryDashboard({ labReports, setLabReports }) {
  const [patientId, setPatientId] = useState('u1');
  const [testName, setTestName] = useState('Thyroid Profile T3/T4/TSH');
  const [category, setCategory] = useState('blood');
  const [summary, setSummary] = useState('TSH: 6.2 uIU/mL (High), T3 and T4 levels Normal.');
  const [uploading, setUploading] = useState(false);

  const handleUploadReport = (e) => {
    e.preventDefault();
    setUploading(true);

    setTimeout(() => {
      // AI Telugu explanation generation simulator
      const mockTeluguExplanation = `మీ థైరాయిడ్ పరీక్ష (TSH) ఫలితాలు 6.2 uIU/mL వద్ద ఉన్నాయి. ఇది సాధారణ స్థాయి కంటే కొంచెం ఎక్కువగా ఉంది. దీనిని హైపోథైరాయిడిజం (థైరాయిడ్ గ్రంధి తక్కువగా పనిచేయడం) అని పిలుస్తారు. దీని వలన అలసట, శరీర బరువు పెరగడం సంభవించవచ్చు. దయచేసి చికిత్స మరియు మందుల కొరకు మీ వైద్యులను సంప్రదించండి.`;

      const newReport = {
        id: 'lr_' + Date.now(),
        patientId,
        patientName: patientId === 'u1' ? 'Ravi Kumar' : 'Anonymous Patient',
        testName,
        category,
        reportDate: new Date().toISOString().split('T')[0],
        resultSummary: summary,
        aiExplanation: mockTeluguExplanation,
        disclaimer: 'AI-generated explanation is for informational purposes only. Please consult your physician for clinical interpretation.'
      };

      setLabReports(prev => [newReport, ...prev]);
      setUploading(false);
      setTestName('');
      setSummary('');
      alert("Lab report successfully processed, translated to Telugu by AI agent, and saved to Patient Medical File.");
    }, 1200);
  };

  return (
    <div className="animate-fade-in">
      <div className="grid-2">
        {/* Left Column: Upload panel */}
        <div className="glass-panel" style={{ padding: '24px' }}>
          <h3>Diagnostic Lab Report Upload Portal</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '20px' }}>Upload clinical lab outputs. The AI Agent will automatically parse and translate the diagnosis.</p>

          <form onSubmit={handleUploadReport} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div>
              <label>Assign to Patient</label>
              <select className="form-input" value={patientId} onChange={e => setPatientId(e.target.value)}>
                <option value="u1">Ravi Kumar (Patient ID: u1)</option>
              </select>
            </div>
            <div>
              <label>Test / Procedure Name</label>
              <input 
                type="text" 
                className="form-input" 
                placeholder="e.g. Thyroid Panel, Head CT Scan"
                value={testName}
                onChange={e => setTestName(e.target.value)}
                required
              />
            </div>
            <div>
              <label>Category</label>
              <select className="form-input" value={category} onChange={e => setCategory(e.target.value)}>
                <option value="blood">Blood Panel</option>
                <option value="xray">X-Ray</option>
                <option value="mri">MRI Scan</option>
                <option value="ct">CT Scan</option>
                <option value="ecg">ECG Graph</option>
              </select>
            </div>
            <div>
              <label>Numerical Results / Clinical Findings Summary</label>
              <textarea 
                className="form-input" 
                style={{ height: '90px', resize: 'none' }}
                value={summary}
                onChange={e => setSummary(e.target.value)}
                required
                placeholder="Total cholesterol: 240, TSH: 6.2..."
              />
            </div>
            <button className="btn btn-primary" type="submit" disabled={uploading}>
              {uploading ? 'Processing AI Translation...' : 'Upload & Auto-Explain Report'}
            </button>
          </form>
        </div>

        {/* Right Column: Lab reports history */}
        <div className="glass-panel" style={{ padding: '24px' }}>
          <h3>Recent Lab Reports Log</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginTop: '16px' }}>
            {labReports.map(rep => (
              <div key={rep.id} style={{ padding: '16px', background: 'rgba(255,255,255,0.02)', borderRadius: '12px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <strong>{rep.testName}</strong>
                  <span className="badge badge-info">{rep.category}</span>
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '4px' }}>Patient: {rep.patientName} | Date: {rep.reportDate}</div>
                <div style={{ fontSize: '0.85rem', margin: '8px 0', borderTop: '1px solid var(--border-color)', paddingTop: '8px' }}>
                  <strong>Findings:</strong> {rep.resultSummary}
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--primary)', fontStyle: 'italic' }}>
                  AI translation uploaded (Telugu).
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// 7. ADMIN DASHBOARD VIEW
function AdminView({ beds, medicines, emergencies }) {
  return (
    <div className="animate-fade-in">
      {/* Top row cards */}
      <div className="analytics-cards">
        <div className="glass-panel stat-card">
          <div>
            <span style={{ color: 'var(--text-muted)' }}>Daily Gross Revenue</span>
            <h3>₹1,24,500</h3>
            <span style={{ color: 'var(--secondary)', fontSize: '0.8rem' }}>+12% vs Yesterday</span>
          </div>
          <div className="stat-icon-wrapper" style={{ background: 'var(--secondary-glow)' }}>
            <TrendingUp color="var(--secondary)" />
          </div>
        </div>
        <div className="glass-panel stat-card">
          <div>
            <span style={{ color: 'var(--text-muted)' }}>ICU Bed Occupancy</span>
            <h3>{beds.filter(b=>b.occupied).length} / {beds.length}</h3>
            <span style={{ color: 'var(--info)', fontSize: '0.8rem' }}>Stable levels</span>
          </div>
          <div className="stat-icon-wrapper" style={{ background: 'rgba(59, 130, 246, 0.15)' }}>
            <Users color="var(--info)" />
          </div>
        </div>
        <div className="glass-panel stat-card">
          <div>
            <span style={{ color: 'var(--text-muted)' }}>Critical Incidents</span>
            <h3>{emergencies.length}</h3>
            <span style={{ color: 'var(--emergency)', fontSize: '0.8rem' }}>Response queue</span>
          </div>
          <div className="stat-icon-wrapper" style={{ background: 'var(--emergency-glow)' }}>
            <AlertTriangle color="var(--emergency)" />
          </div>
        </div>
      </div>

      <div className="grid-2">
        {/* Left Column: Department stats bar chart */}
        <div className="glass-panel" style={{ padding: '24px' }}>
          <h3>Department Activity Analysis</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '20px' }}>OPD and emergency patient check-ins by clinical unit.</p>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '4px' }}>
                <span>Cardiology Department</span>
                <strong>42 Patients</strong>
              </div>
              <div style={{ height: '8px', background: 'rgba(255,255,255,0.06)', borderRadius: '4px' }}>
                <div style={{ width: '80%', height: '100%', background: 'var(--primary)', borderRadius: '4px' }} />
              </div>
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '4px' }}>
                <span>General Medicine</span>
                <strong>68 Patients</strong>
              </div>
              <div style={{ height: '8px', background: 'rgba(255,255,255,0.06)', borderRadius: '4px' }}>
                <div style={{ width: '95%', height: '100%', background: 'var(--secondary)', borderRadius: '4px' }} />
              </div>
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '4px' }}>
                <span>Neurology Division</span>
                <strong>18 Patients</strong>
              </div>
              <div style={{ height: '8px', background: 'rgba(255,255,255,0.06)', borderRadius: '4px' }}>
                <div style={{ width: '35%', height: '100%', background: 'var(--info)', borderRadius: '4px' }} />
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Live Audit Logs */}
        <div className="glass-panel" style={{ padding: '24px' }}>
          <h3>Real-time System Audit & n8n Hooks</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '16px', fontSize: '0.85rem' }}>
            <div style={{ padding: '10px', background: 'rgba(255,255,255,0.02)', borderRadius: '6px' }}>
              <span style={{ color: 'var(--secondary)' }}>[OK]</span> n8n-Medicine-Reminder scheduler finished daily dispatch at 07:00 AM.
            </div>
            <div style={{ padding: '10px', background: 'rgba(255,255,255,0.02)', borderRadius: '6px' }}>
              <span style={{ color: 'var(--info)' }}>[INFO]</span> Lab Report explanation generated by Gemini AI Node for Patient: Ravi Kumar.
            </div>
            <div style={{ padding: '10px', background: 'rgba(255,255,255,0.02)', borderRadius: '6px' }}>
              <span style={{ color: 'var(--warning)' }}>[WARN]</span> Pharmacy stock drop for Pantoprazole. RESTOCK trigger fired to supplier.
            </div>
            <div style={{ padding: '10px', background: 'rgba(255,255,255,0.02)', borderRadius: '6px' }}>
              <span style={{ color: 'var(--emergency)' }}>[ALERT]</span> Emergency bypass hook called from Homepage. Doctor alarm active.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
