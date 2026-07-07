import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

// User Schema (Patient, Doctor, Staff, Pharmacy, Lab, Admin)
const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { 
    type: String, 
    required: true, 
    enum: ['patient', 'doctor', 'staff', 'pharmacy', 'laboratory', 'admin'] 
  },
  details: {
    phone: String,
    specialty: String, // For doctors (e.g., General Physician, Cardiologist, etc.)
    qualification: String,
    roomNo: String, // For doctors/staff
    age: Number,
    gender: String,
    bloodGroup: String,
    emergencyContactName: String,
    emergencyContactPhone: String,
    insuranceProvider: String,
    insurancePolicyNumber: String,
    insuranceLimit: Number,
    insuranceClaimed: { type: Number, default: 0 }
  },
  createdAt: { type: Date, default: Date.now }
});

// Hash password before saving
UserSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (err) {
    next(err);
  }
});

UserSchema.methods.comparePassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// Appointment Schema
const AppointmentSchema = new mongoose.Schema({
  patientId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  doctorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  dateTime: { type: Date, required: true },
  status: { 
    type: String, 
    enum: ['scheduled', 'rescheduled', 'completed', 'cancelled'], 
    default: 'scheduled' 
  },
  reason: String,
  symptoms: [String],
  createdAt: { type: Date, default: Date.now }
});

// Prescription Schema
const PrescriptionSchema = new mongoose.Schema({
  appointmentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Appointment' },
  patientId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  doctorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  date: { type: Date, default: Date.now },
  medicines: [{
    name: { type: String, required: true },
    dosage: { type: String, required: true }, // e.g. "1-0-1" or "Once daily"
    durationDays: { type: Number, required: true },
    instructions: String, // e.g. "After food"
    adherence: { type: Boolean, default: true } // Mock reminder tracker
  }],
  notes: String,
  followUpRequired: { type: Boolean, default: false },
  followUpAssignee: { type: String, enum: ['doctor', 'staff'] }
});

// Lab Report Schema
const LabReportSchema = new mongoose.Schema({
  patientId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  doctorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  testName: { type: String, required: true }, // e.g. Blood Panel, MRI, X-Ray
  category: { type: String, enum: ['blood', 'xray', 'mri', 'ct', 'ecg'], required: true },
  reportDate: { type: Date, default: Date.now },
  resultSummary: String,
  fileUrl: String,
  status: { type: String, enum: ['pending', 'completed'], default: 'completed' },
  aiExplanation: String, // AI-generated breakdown for patients
  disclaimer: { 
    type: String, 
    default: "AI-generated explanation is for informational purposes only. Please consult your physician for clinical interpretation." 
  }
});

// Medicine/Inventory Schema
const MedicineSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  unitsAvailable: { type: Number, required: true, default: 0 },
  strips: { type: Number, required: true, default: 0 },
  expiryDate: { type: Date, required: true },
  batchNumber: { type: String, required: true },
  supplier: String,
  minThreshold: { type: Number, default: 10 }, // For low stock alerts
  costPerUnit: { type: Number, default: 0 }
});

// Follow Up Schema
const FollowUpSchema = new mongoose.Schema({
  prescriptionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Prescription', required: true },
  patientId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  doctorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  assignee: { type: String, enum: ['doctor', 'staff'], required: true },
  scheduledDate: { type: Date, required: true },
  status: { type: String, enum: ['pending', 'completed', 'missed'], default: 'pending' },
  notes: String,
  lastContacted: Date,
  reminderIntervalDays: { type: Number, default: 3 } // E.g., every 3 days for doctor, weekly for staff review
});

// Emergency Alert Schema
const EmergencySchema = new mongoose.Schema({
  patientId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  patientName: String,
  symptoms: String,
  reportedAt: { type: Date, default: Date.now },
  status: { type: String, enum: ['active', 'resolved'], default: 'active' },
  assignedDoctorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  severityLevel: { type: String, enum: ['critical', 'moderate'], default: 'critical' },
  buzzerActive: { type: Boolean, default: true }
});

// Notification Schema
const NotificationSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true },
  message: { type: String, required: true },
  type: { type: String, enum: ['info', 'warning', 'emergency', 'reminder'], default: 'info' },
  isRead: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});

export const User = mongoose.model('User', UserSchema);
export const Appointment = mongoose.model('Appointment', AppointmentSchema);
export const Prescription = mongoose.model('Prescription', PrescriptionSchema);
export const LabReport = mongoose.model('LabReport', LabReportSchema);
export const Medicine = mongoose.model('Medicine', MedicineSchema);
export const FollowUp = mongoose.model('FollowUp', FollowUpSchema);
export const Emergency = mongoose.model('Emergency', EmergencySchema);
export const Notification = mongoose.model('Notification', NotificationSchema);
