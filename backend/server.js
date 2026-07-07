import express from 'express';
import cors from 'cors';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import mongoose from 'mongoose';

// Load Environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5001;
const JWT_SECRET = process.env.JWT_SECRET || 'mediverse_secret_key_12345';
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/mediverse-ai';
const corsOrigins = (process.env.CORS_ORIGIN || 'http://localhost:3000,http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || corsOrigins.includes(origin) || origin.endsWith('.vercel.app')) {
      callback(null, true);
      return;
    }

    callback(new Error('Not allowed by CORS'));
  },
  credentials: true
}));
app.use(express.json());

// In-Memory Database Fallback (For instant run if MongoDB is not running)
let useFallbackDb = false;
let mockDb = {
  users: [],
  appointments: [],
  prescriptions: [],
  labReports: [],
  medicines: [],
  followUps: [],
  emergencies: [],
  notifications: []
};

// Seed Fallback Database with Mock Data
const seedMockData = () => {
  const salt = bcrypt.genSaltSync(10);
  const hashedPassword = bcrypt.hashSync('password123', salt);

  const mockUsers = [
    {
      _id: 'u1',
      name: 'Ravi Kumar',
      email: 'patient@mediverse.com',
      password: hashedPassword,
      role: 'patient',
      details: {
        phone: '9876543210',
        age: 34,
        gender: 'Male',
        bloodGroup: 'O+',
        emergencyContactName: 'Sita Kumar',
        emergencyContactPhone: '9876543211',
        insuranceProvider: 'Star Health Insurance',
        insurancePolicyNumber: 'SHI-883921-A',
        insuranceLimit: 500000,
        insuranceClaimed: 45000
      }
    },
    {
      _id: 'u2',
      name: 'Dr. Srinivas Rao',
      email: 'doctor@mediverse.com',
      password: hashedPassword,
      role: 'doctor',
      details: {
        phone: '9876543212',
        specialty: 'Cardiologist',
        qualification: 'MD, DM (Cardiology)',
        roomNo: 'OPD-102'
      }
    },
    {
      _id: 'u3',
      name: 'Latha Reddy',
      email: 'staff@mediverse.com',
      password: hashedPassword,
      role: 'staff',
      details: {
        phone: '9876543213',
        roomNo: 'Nursing Station A'
      }
    },
    {
      _id: 'u4',
      name: 'Anil Kumar',
      email: 'pharmacy@mediverse.com',
      password: hashedPassword,
      role: 'pharmacy',
      details: {
        phone: '9876543214',
        roomNo: 'Ground Floor Pharmacy'
      }
    },
    {
      _id: 'u5',
      name: 'Meena Sharma',
      email: 'lab@mediverse.com',
      password: hashedPassword,
      role: 'laboratory',
      details: {
        phone: '9876543215',
        roomNo: 'Lab Unit B'
      }
    },
    {
      _id: 'u6',
      name: 'Admin Chief',
      email: 'admin@mediverse.com',
      password: hashedPassword,
      role: 'admin',
      details: {
        phone: '9876543216'
      }
    }
  ];

  const mockMedicines = [
    { _id: 'm1', name: 'Atorvastatin 10mg', unitsAvailable: 150, strips: 15, expiryDate: new Date('2027-12-15'), batchNumber: 'BAT-ATV-01', supplier: 'Aurobindo Pharma', minThreshold: 30, costPerUnit: 15 },
    { _id: 'm2', name: 'Metformin 500mg', unitsAvailable: 250, strips: 25, expiryDate: new Date('2026-08-30'), batchNumber: 'BAT-MET-11', supplier: 'Dr. Reddy\'s Labs', minThreshold: 40, costPerUnit: 5 },
    { _id: 'm3', name: 'Aspirin 75mg', unitsAvailable: 180, strips: 18, expiryDate: new Date('2027-04-10'), batchNumber: 'BAT-ASP-43', supplier: 'Cipla Ltd', minThreshold: 30, costPerUnit: 3 },
    { _id: 'm4', name: 'Pantoprazole 40mg', unitsAvailable: 12, strips: 1, expiryDate: new Date('2026-09-01'), batchNumber: 'BAT-PAN-09', supplier: 'Sun Pharma', minThreshold: 20, costPerUnit: 8 }, // Low Stock Alert
    { _id: 'm5', name: 'Paracetamol 650mg', unitsAvailable: 300, strips: 30, expiryDate: new Date('2026-06-01'), batchNumber: 'BAT-PCM-88', supplier: 'GlaxoSmithKline', minThreshold: 50, costPerUnit: 2 } // Expired / Near Expiry
  ];

  const mockAppointments = [
    {
      _id: 'ap1',
      patientId: 'u1',
      doctorId: 'u2',
      dateTime: new Date(Date.now() + 24 * 60 * 60 * 1000), // tomorrow
      status: 'scheduled',
      reason: 'Routine cardiac health monitoring',
      symptoms: ['Mild shortness of breath', 'High blood pressure history']
    }
  ];

  const mockPrescriptions = [
    {
      _id: 'pr1',
      appointmentId: 'ap1',
      patientId: 'u1',
      doctorId: 'u2',
      date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // 7 days ago
      medicines: [
        { name: 'Atorvastatin 10mg', dosage: '0-0-1', durationDays: 30, instructions: 'At bedtime', adherence: true },
        { name: 'Aspirin 75mg', dosage: '1-0-0', durationDays: 30, instructions: 'After breakfast', adherence: true }
      ],
      notes: 'Continue light exercises. Keep monitoring sodium intake.',
      followUpRequired: true,
      followUpAssignee: 'doctor'
    }
  ];

  const mockLabReports = [
    {
      _id: 'lr1',
      patientId: 'u1',
      doctorId: 'u2',
      testName: 'Lipid Profile Panel',
      category: 'blood',
      reportDate: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
      resultSummary: 'Total Cholesterol: 240 mg/dL (High), LDL: 160 mg/dL (High), HDL: 45 mg/dL (Normal)',
      fileUrl: '#',
      status: 'completed',
      aiExplanation: 'మీ లిపిడ్ ప్రొఫైల్ రక్త పరీక్ష ఫలితాలు కొలెస్ట్రాల్ స్థాయిలు ఎక్కువగా ఉన్నాయని చూపిస్తున్నాయి. ముఖ్యంగా LDL (చెడు కొలెస్ట్రాల్) 160 mg/dL వద్ద ఎక్కువగా ఉంది (సాధారణంగా 100 కంటే తక్కువ ఉండాలి). ఇది గుండె జబ్బుల ప్రమాదాన్ని పెంచుతుంది. మీ వైద్యులు సూచించిన ఆహార మార్పులు మరియు మందులను క్రమం తప్పకుండా పాటించండి.',
      disclaimer: 'AI-generated explanation is for informational purposes only. Please consult your physician for clinical interpretation.'
    }
  ];

  const mockFollowUps = [
    {
      _id: 'f1',
      prescriptionId: 'pr1',
      patientId: 'u1',
      doctorId: 'u2',
      assignee: 'doctor',
      scheduledDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
      status: 'pending',
      notes: 'Check blood pressure levels and medication compliance.',
      lastContacted: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000)
    }
  ];

  const mockNotifications = [
    {
      _id: 'n1',
      userId: 'u1',
      title: 'Appointment Confirmed',
      message: 'Your appointment with Dr. Srinivas Rao is scheduled for tomorrow at 10:00 AM.',
      type: 'info',
      isRead: false,
      createdAt: new Date()
    }
  ];

  mockDb.users = mockUsers;
  mockDb.medicines = mockMedicines;
  mockDb.appointments = mockAppointments;
  mockDb.prescriptions = mockPrescriptions;
  mockDb.labReports = mockLabReports;
  mockDb.followUps = mockFollowUps;
  mockDb.notifications = mockNotifications;
  console.log('✔ Fallback in-memory database seeded successfully!');
};

// Attempt Mongoose database connection
mongoose.connect(MONGO_URI)
  .then(() => {
    console.log('📡 Connected to MongoDB successfully.');
  })
  .catch((err) => {
    console.log('⚠️ MongoDB Connection failed. Switching to in-memory database fallback for seamless testing!');
    useFallbackDb = true;
    seedMockData();
  });

// Import models (only needed if mongoose is working, but we can dynamically import or just write routes that handle both)
import { User, Appointment, Prescription, LabReport, Medicine, FollowUp, Emergency, Notification } from './models.js';

// Authentication Middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) return res.status(401).json({ message: 'Access Denied. No token provided.' });

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) return res.status(403).json({ message: 'Invalid or expired token.' });
    req.user = user;
    next();
  });
};

// --- AUTHENTICATION ROUTES ---

app.post('/api/auth/register', async (req, res) => {
  const { name, email, password, role, details } = req.body;

  try {
    if (useFallbackDb) {
      const exists = mockDb.users.some(u => u.email === email);
      if (exists) return res.status(400).json({ message: 'User already exists' });

      const salt = bcrypt.genSaltSync(10);
      const hashedPassword = bcrypt.hashSync(password, salt);
      const newUser = {
        _id: 'u_' + Math.random().toString(36).substr(2, 9),
        name,
        email,
        password: hashedPassword,
        role,
        details: details || {}
      };
      mockDb.users.push(newUser);
      
      const token = jwt.sign({ id: newUser._id, role: newUser.role, name: newUser.name }, JWT_SECRET, { expiresIn: '24h' });
      return res.status(201).json({ token, user: { id: newUser._id, name: newUser.name, email: newUser.email, role: newUser.role } });
    } else {
      const exists = await User.findOne({ email });
      if (exists) return res.status(400).json({ message: 'User already exists' });

      const newUser = new User({ name, email, password, role, details });
      await newUser.save();

      const token = jwt.sign({ id: newUser._id, role: newUser.role, name: newUser.name }, JWT_SECRET, { expiresIn: '24h' });
      return res.status(201).json({ token, user: { id: newUser._id, name: newUser.name, email: newUser.email, role: newUser.role } });
    }
  } catch (err) {
    res.status(500).json({ message: 'Error registering user', error: err.message });
  }
});

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;

  try {
    if (useFallbackDb) {
      const user = mockDb.users.find(u => u.email === email);
      if (!user) return res.status(400).json({ message: 'Invalid email or password.' });

      const validPassword = bcrypt.compareSync(password, user.password);
      if (!validPassword) return res.status(400).json({ message: 'Invalid email or password.' });

      const token = jwt.sign({ id: user._id, role: user.role, name: user.name }, JWT_SECRET, { expiresIn: '24h' });
      return res.json({ token, user: { id: user._id, name: user.name, email: user.email, role: user.role, details: user.details } });
    } else {
      const user = await User.findOne({ email });
      if (!user) return res.status(400).json({ message: 'Invalid email or password.' });

      const validPassword = await user.comparePassword(password);
      if (!validPassword) return res.status(400).json({ message: 'Invalid email or password.' });

      const token = jwt.sign({ id: user._id, role: user.role, name: user.name }, JWT_SECRET, { expiresIn: '24h' });
      return res.json({ token, user: { id: user._id, name: user.name, email: user.email, role: user.role, details: user.details } });
    }
  } catch (err) {
    res.status(500).json({ message: 'Error during login', error: err.message });
  }
});

app.get('/api/auth/me', authenticateToken, async (req, res) => {
  try {
    if (useFallbackDb) {
      const user = mockDb.users.find(u => u._id === req.user.id);
      if (!user) return res.status(404).json({ message: 'User not found' });
      return res.json({ id: user._id, name: user.name, email: user.email, role: user.role, details: user.details });
    } else {
      const user = await User.findById(req.user.id).select('-password');
      if (!user) return res.status(404).json({ message: 'User not found' });
      return res.json(user);
    }
  } catch (err) {
    res.status(500).json({ message: 'Error fetching profile', error: err.message });
  }
});

// --- APPOINTMENTS ENDPOINTS ---

app.get('/api/appointments', authenticateToken, async (req, res) => {
  try {
    if (useFallbackDb) {
      let list = [...mockDb.appointments];
      if (req.user.role === 'patient') {
        list = list.filter(a => a.patientId === req.user.id);
      } else if (req.user.role === 'doctor') {
        list = list.filter(a => a.doctorId === req.user.id);
      }
      // Populate name maps
      list = list.map(a => {
        const patient = mockDb.users.find(u => u._id === a.patientId);
        const doctor = mockDb.users.find(u => u._id === a.doctorId);
        return {
          ...a,
          patientName: patient ? patient.name : 'Unknown Patient',
          doctorName: doctor ? doctor.name : 'Unknown Doctor',
          specialty: doctor?.details?.specialty || 'General Physician'
        };
      });
      return res.json(list);
    } else {
      let query = {};
      if (req.user.role === 'patient') query.patientId = req.user.id;
      if (req.user.role === 'doctor') query.doctorId = req.user.id;

      const list = await Appointment.find(query)
        .populate('patientId', 'name details')
        .populate('doctorId', 'name details');
      return res.json(list);
    }
  } catch (err) {
    res.status(500).json({ message: 'Error fetching appointments', error: err.message });
  }
});

app.post('/api/appointments', authenticateToken, async (req, res) => {
  const { doctorId, dateTime, reason, symptoms } = req.body;

  try {
    if (useFallbackDb) {
      const newAppt = {
        _id: 'ap_' + Math.random().toString(36).substr(2, 9),
        patientId: req.user.id,
        doctorId,
        dateTime: new Date(dateTime),
        status: 'scheduled',
        reason,
        symptoms: symptoms || []
      };
      mockDb.appointments.push(newAppt);

      // Trigger Notification
      mockDb.notifications.push({
        _id: 'n_' + Math.random().toString(36).substr(2, 9),
        userId: doctorId,
        title: 'New Appointment Booked',
        message: `${req.user.name} has scheduled an appointment for ${new Date(dateTime).toLocaleString()}`,
        type: 'info',
        isRead: false,
        createdAt: new Date()
      });

      return res.status(201).json(newAppt);
    } else {
      const newAppt = new Appointment({
        patientId: req.user.id,
        doctorId,
        dateTime,
        reason,
        symptoms
      });
      await newAppt.save();

      // Trigger Notification
      const notification = new Notification({
        userId: doctorId,
        title: 'New Appointment Booked',
        message: `${req.user.name} has scheduled an appointment for ${new Date(dateTime).toLocaleString()}`,
        type: 'info'
      });
      await notification.save();

      return res.status(201).json(newAppt);
    }
  } catch (err) {
    res.status(500).json({ message: 'Error booking appointment', error: err.message });
  }
});

// --- PRESCRIPTIONS ENDPOINTS ---

app.get('/api/prescriptions', authenticateToken, async (req, res) => {
  try {
    if (useFallbackDb) {
      let list = [...mockDb.prescriptions];
      if (req.user.role === 'patient') {
        list = list.filter(p => p.patientId === req.user.id);
      } else if (req.user.role === 'doctor') {
        list = list.filter(p => p.doctorId === req.user.id);
      }
      list = list.map(p => {
        const patient = mockDb.users.find(u => u._id === p.patientId);
        const doctor = mockDb.users.find(u => u._id === p.doctorId);
        return {
          ...p,
          patientName: patient ? patient.name : 'Unknown Patient',
          doctorName: doctor ? doctor.name : 'Unknown Doctor'
        };
      });
      return res.json(list);
    } else {
      let query = {};
      if (req.user.role === 'patient') query.patientId = req.user.id;
      if (req.user.role === 'doctor') query.doctorId = req.user.id;

      const list = await Prescription.find(query)
        .populate('patientId', 'name')
        .populate('doctorId', 'name');
      return res.json(list);
    }
  } catch (err) {
    res.status(500).json({ message: 'Error fetching prescriptions', error: err.message });
  }
});

app.post('/api/prescriptions', authenticateToken, async (req, res) => {
  const { patientId, appointmentId, medicines, notes, followUpRequired, followUpAssignee } = req.body;

  try {
    if (useFallbackDb) {
      const newPresc = {
        _id: 'pr_' + Math.random().toString(36).substr(2, 9),
        appointmentId,
        patientId,
        doctorId: req.user.id,
        date: new Date(),
        medicines,
        notes,
        followUpRequired,
        followUpAssignee
      };
      mockDb.prescriptions.push(newPresc);

      // Create Follow Up if required
      if (followUpRequired) {
        mockDb.followUps.push({
          _id: 'f_' + Math.random().toString(36).substr(2, 9),
          prescriptionId: newPresc._id,
          patientId,
          doctorId: req.user.id,
          assignee: followUpAssignee,
          scheduledDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000), // 3 days later
          status: 'pending',
          notes: `Follow-up following cardiac/medication consultation. Assignee: ${followUpAssignee}`
        });
      }

      // Pharmacy alert
      mockDb.notifications.push({
        _id: 'n_' + Math.random().toString(36).substr(2, 9),
        userId: 'u4', // Pharmacy User
        title: 'New Prescription Dispensing Request',
        message: `Prescription added for patient ID: ${patientId}. Ready for packaging.`,
        type: 'info',
        isRead: false,
        createdAt: new Date()
      });

      return res.status(201).json(newPresc);
    } else {
      const newPresc = new Prescription({
        appointmentId,
        patientId,
        doctorId: req.user.id,
        medicines,
        notes,
        followUpRequired,
        followUpAssignee
      });
      await newPresc.save();

      if (followUpRequired) {
        const newFollowUp = new FollowUp({
          prescriptionId: newPresc._id,
          patientId,
          doctorId: req.user.id,
          assignee: followUpAssignee,
          scheduledDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
          notes: `Follow-up assigned to ${followUpAssignee}`
        });
        await newFollowUp.save();
      }

      // Pharmacy alert (find a pharmacy user)
      const pharmacyUser = await User.findOne({ role: 'pharmacy' });
      if (pharmacyUser) {
        const notif = new Notification({
          userId: pharmacyUser._id,
          title: 'New Prescription Dispensing Request',
          message: `Prescription added. Ready for packaging.`,
          type: 'info'
        });
        await notif.save();
      }

      return res.status(201).json(newPresc);
    }
  } catch (err) {
    res.status(500).json({ message: 'Error prescribing', error: err.message });
  }
});

// --- EMERGENCY ENDPOINTS ---

app.get('/api/emergencies', authenticateToken, async (req, res) => {
  try {
    if (useFallbackDb) {
      return res.json(mockDb.emergencies.filter(e => e.status === 'active'));
    } else {
      const list = await Emergency.find({ status: 'active' }).populate('patientId', 'name details');
      return res.json(list);
    }
  } catch (err) {
    res.status(500).json({ message: 'Error fetching emergencies', error: err.message });
  }
});

app.post('/api/emergencies', authenticateToken, async (req, res) => {
  const { symptoms, patientName } = req.body;

  try {
    if (useFallbackDb) {
      const newEmergency = {
        _id: 'em_' + Math.random().toString(36).substr(2, 9),
        patientId: req.user.role === 'patient' ? req.user.id : null,
        patientName: patientName || req.user.name || 'Anonymous Patient',
        symptoms: symptoms || 'Severe emergency alert triggered by user.',
        reportedAt: new Date(),
        status: 'active',
        buzzerActive: true,
        severityLevel: 'critical'
      };
      mockDb.emergencies.push(newEmergency);

      // Create broadcast notifications for ALL doctors & staff
      mockDb.users.forEach(u => {
        if (u.role === 'doctor' || u.role === 'staff') {
          mockDb.notifications.push({
            _id: 'n_' + Math.random().toString(36).substr(2, 9),
            userId: u._id,
            title: '🚨 RED EMERGENCY ALERT',
            message: `Emergency patient: ${newEmergency.patientName}. Symptoms: ${newEmergency.symptoms}. Triggering hospital buzzer.`,
            type: 'emergency',
            isRead: false,
            createdAt: new Date()
          });
        }
      });

      return res.status(201).json(newEmergency);
    } else {
      const newEmergency = new Emergency({
        patientId: req.user.role === 'patient' ? req.user.id : null,
        patientName: patientName || req.user.name || 'Anonymous Patient',
        symptoms: symptoms || 'Severe emergency alert triggered by user.',
        status: 'active',
        buzzerActive: true
      });
      await newEmergency.save();

      // Notify doctors/staff
      const medicalStaff = await User.find({ role: { $in: ['doctor', 'staff'] } });
      const notifs = medicalStaff.map(staff => ({
        userId: staff._id,
        title: '🚨 RED EMERGENCY ALERT',
        message: `Emergency patient: ${newEmergency.patientName}. Symptoms: ${newEmergency.symptoms}.`,
        type: 'emergency'
      }));
      await Notification.insertMany(notifs);

      return res.status(201).json(newEmergency);
    }
  } catch (err) {
    res.status(500).json({ message: 'Error triggering emergency', error: err.message });
  }
});

// --- PHARMACY & INVENTORY ENDPOINTS ---

app.get('/api/inventory', authenticateToken, async (req, res) => {
  try {
    if (useFallbackDb) {
      return res.json(mockDb.medicines);
    } else {
      const list = await Medicine.find({});
      return res.json(list);
    }
  } catch (err) {
    res.status(500).json({ message: 'Error fetching inventory', error: err.message });
  }
});

// --- LAB REPORTS ENDPOINTS ---

app.get('/api/lab-reports', authenticateToken, async (req, res) => {
  try {
    if (useFallbackDb) {
      let list = [...mockDb.labReports];
      if (req.user.role === 'patient') {
        list = list.filter(l => l.patientId === req.user.id);
      }
      return res.json(list);
    } else {
      let query = {};
      if (req.user.role === 'patient') query.patientId = req.user.id;
      const list = await LabReport.find(query).populate('patientId', 'name');
      return res.json(list);
    }
  } catch (err) {
    res.status(500).json({ message: 'Error fetching lab reports', error: err.message });
  }
});

app.post('/api/lab-reports', authenticateToken, async (req, res) => {
  const { patientId, testName, category, resultSummary, fileUrl, aiExplanation } = req.body;

  try {
    if (useFallbackDb) {
      const newReport = {
        _id: 'lr_' + Math.random().toString(36).substr(2, 9),
        patientId,
        doctorId: 'u2', // Auto-assign to Dr. Srinivas Rao for mock demo
        testName,
        category,
        reportDate: new Date(),
        resultSummary,
        fileUrl: fileUrl || '#',
        status: 'completed',
        aiExplanation: aiExplanation || 'విశ్లేషణ లోడ్ అవుతోంది... (AI-generated Telugu explanation summary)',
        disclaimer: 'AI-generated explanation is for informational purposes only. Please consult your physician for clinical interpretation.'
      };
      mockDb.labReports.push(newReport);

      // Notify patient and doctor
      mockDb.notifications.push({
        _id: 'n_' + Math.random().toString(36).substr(2, 9),
        userId: patientId,
        title: 'Lab Report Uploaded',
        message: `Your ${testName} report is ready and available in your health portal.`,
        type: 'info',
        isRead: false,
        createdAt: new Date()
      });

      return res.status(201).json(newReport);
    } else {
      const newReport = new LabReport({
        patientId,
        doctorId: '507f1f77bcf86cd799439011', // placeholder or actual doctor id
        testName,
        category,
        resultSummary,
        fileUrl,
        aiExplanation
      });
      await newReport.save();

      // Notify Patient
      const notif = new Notification({
        userId: patientId,
        title: 'Lab Report Uploaded',
        message: `Your ${testName} report is ready.`,
        type: 'info'
      });
      await notif.save();

      return res.status(201).json(newReport);
    }
  } catch (err) {
    res.status(500).json({ message: 'Error saving report', error: err.message });
  }
});

// --- AI SERVICES ---

// AI Chatbot endpoint
app.post('/api/ai/chat', async (req, res) => {
  const { message, history } = req.body;

  // AI symptom checklist for triage
  const criticalKeywords = ['chest pain', 'severe head injury', 'difficulty breathing', 'breathless', 'paralysis', 'unconscious', 'severe bleeding', 'stroke symptoms', 'గుండె నొప్పి', 'శ్వాస తీసుకోవడం కష్టం'];
  
  const isCritical = criticalKeywords.some(keyword => message.toLowerCase().includes(keyword));

  let replyText = '';
  let triggerEmergency = false;
  let recommendedSpecialist = '';

  if (isCritical) {
    triggerEmergency = true;
    replyText = `🚨 WARNING: Your symptoms suggest a potential medical emergency! Please call 108 immediately or visit the nearest hospital emergency room. I have triggered our internal hospital emergency system to notify an on-duty doctor. Please stay calm.`;
  } else {
    // Basic clinical routing simulation
    const symptoms = message.toLowerCase();
    if (symptoms.includes('headache') || symptoms.includes('migraine') || symptoms.includes('faint')) {
      recommendedSpecialist = 'Neurologist';
      replyText = `Based on your symptoms (neurological indicators), we recommend consulting a Neurologist. You can schedule an appointment with Dr. Srinivas Rao (OPD-102) or another available specialist. Note: This recommendation is for informational guidance only. Please consult a professional.`;
    } else if (symptoms.includes('cough') || symptoms.includes('fever') || symptoms.includes('cold') || symptoms.includes('body pain')) {
      recommendedSpecialist = 'General Physician';
      replyText = `It seems like you have symptoms of a common viral infection or fever. We recommend booking a slot with a General Physician. Rest well, stay hydrated. Note: Recommendations are informational. Please consult a doctor.`;
    } else if (symptoms.includes('chest') || symptoms.includes('heart') || symptoms.includes('palpitations') || symptoms.includes('bp')) {
      recommendedSpecialist = 'Cardiologist';
      replyText = `You mentioned chest/cardiac related indicators. We advise checking in with a Cardiologist. Note: This is an informational advice. If symptoms are severe, please select 'Emergency' or call 108.`;
    } else if (symptoms.includes('bone') || symptoms.includes('fracture') || symptoms.includes('joint') || symptoms.includes('back pain')) {
      recommendedSpecialist = 'Orthopedic';
      replyText = `For joint or bone related pain, an Orthopedic specialist is recommended. Would you like us to open the appointment booking manager for Orthopedics?`;
    } else if (symptoms.includes('skin') || symptoms.includes('rash') || symptoms.includes('itch')) {
      recommendedSpecialist = 'Dermatologist';
      replyText = `For dermatological concerns such as skin rashes or itching, consulting a Dermatologist is recommended.`;
    } else {
      recommendedSpecialist = 'General Physician';
      replyText = `Hello! I am MediVerse AI. I can guide you based on your symptoms. Tell me how you feel, or select 'Emergency' for critical support. Based on general checks, you can begin by booking a consultation with a General Physician.`;
    }
  }

  res.json({
    reply: replyText,
    isCritical,
    triggerEmergency,
    recommendedSpecialist,
    disclaimer: "This advice is powered by AI and is for general information. Always seek direct professional medical consultation."
  });
});

// Voice Translate Simulation (Telugu <-> English)
app.post('/api/ai/voice-translate', (req, res) => {
  const { text, fromLanguage } = req.body;

  let translation = '';
  if (fromLanguage === 'te') {
    // Translate Telugu to English
    translation = `Translated to English: "Patient reports feeling chest tightness and palpitations since yesterday evening. No previous history of cardiac arrest."`;
  } else {
    // Translate English to Telugu
    translation = `తెలుగు అనువాదం: "దయచేసి ఆందోళన చెందకండి. మేము ఇప్పుడే మీ గుండె కొట్టుకునే వేగాన్ని మరియు రక్తపోటును పరీక్షిస్తాము. మీరు ఈ మందులను రోజుకు ఒకసారి వేసుకోవాలి."`;
  }

  res.json({
    originalText: text,
    translatedText: translation
  });
});

// --- ANALYTICS ENDPOINTS ---

app.get('/api/analytics', authenticateToken, (req, res) => {
  // Return some stats for the Admin and General dashboards
  res.json({
    dailyPatients: [45, 52, 60, 48, 70, 85, 90],
    appointmentsByDept: {
      Cardiology: 12,
      Neurology: 8,
      Ortho: 15,
      General: 32,
      Dermatology: 9
    },
    totalStats: {
      bedsOccupied: 14,
      bedsTotal: 30,
      activeEmergencies: useFallbackDb ? mockDb.emergencies.filter(e => e.status === 'active').length : 2,
      revenueToday: 124500,
      inventoryShortages: 3,
      patientSatisfaction: 94
    }
  });
});

// Server listener
app.listen(PORT, () => {
  console.log(`🚀 MediVerse AI Backend running on port ${PORT}`);
});
