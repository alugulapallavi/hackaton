# MediVerse AI - n8n Automation Workflows Guide

This folder contains the automation blueprint for the MediVerse AI Hospital Ecosystem. We use **n8n** to manage background workflows, alerts, notifications, and AI integrations asynchronously.

Below is the definition of the 7 core workflows that automate hospital tasks after users trigger events in the React frontend or Node.js backend.

---

## 1. 🚨 Emergency Workflow

### Purpose:
Automatically handle emergency situations by alerting medical staff immediately, playing alerts on dashboards, and maintaining a legal audit log of critical care events.

### Workflow Pipeline:
1. **Webhook Trigger**: Receives a `POST` request from the backend `/api/emergencies` with patient name, ID, and reported symptoms.
2. **Assign Doctor (Switch/Router)**: Queries the database (MongoDB node) for an available doctor matching the department or general duty.
3. **Notify Active Terminals**: Broadcasts via WebSockets/SSE to Doctor and Staff dashboards (activates buzzer alarm and red warning cards).
4. **External Alerting (Twilio/Nodemailer)**:
   - Sends SMS via **Twilio** to the primary on-call emergency doctor.
   - Sends urgent email via **Gmail/Nodemailer** to the Chief Medical Officer.
5. **Log Case**: Inserts an audit log entry in the `emergencies` collections.

```json
// Node snippet for n8n emergency trigger
{
  "parameters": {
    "path": "mediverse-emergency-trigger",
    "responseMode": "onReceived",
    "options": {}
  },
  "name": "Webhook Emergency Trigger",
  "type": "n8n-nodes-base.webhook",
  "typeVersion": 1,
  "position": [100, 300]
}
```

---

## 2. 📅 Appointment Workflow

### Purpose:
Manages patient scheduling, prevents double booking, and sets up chronologically delayed patient reminders.

### Workflow Pipeline:
1. **Webhook Trigger**: Activated when a patient schedules an appointment via `/api/appointments`.
2. **Availability Check (MongoDB Node)**: Validates that the doctor has no overlapping appointments within a 30-minute block.
3. **Send Confirmation**:
   - Email to Patient with calendar invite (.ics).
   - In-app notification pushed to Doctor dashboard.
4. **Schedule Reminders (Wait Node)**:
   - A **Wait node** pauses the workflow execution until **24 hours before** the appointment.
   - Triggers a reminder SMS/Email to the patient.
   - A second **Wait node** pauses until **2 hours before** to remind them to check-in.

---

## 3. 💊 Medicine Reminder Workflow

### Purpose:
Automates scheduled medicine reminders to patients based on active doctor prescriptions, improving medicine adherence.

### Workflow Pipeline:
1. **Cron Trigger**: Runs every morning at 7:00 AM, 1:00 PM, and 8:00 PM (corresponds to breakfast, lunch, and dinner times).
2. **Fetch Active Prescriptions (MongoDB Node)**: Queries for all prescriptions where the current date is between `prescription.date` and `prescription.date + durationDays`.
3. **Loop Over Patients**: Matches medication dosages (e.g., `1-0-1` for morning and night).
4. **Adherence Alert Node**: Sends WhatsApp/SMS notifications with medicine names and times.
5. **Acknowledge Callback**: If the patient clicks the "Taken" button in the SMS/App, a webhook updates the prescription compliance log.

---

## 4. ❤️ Follow-up Workflow

### Purpose:
Automates patient recovery follow-ups by routing tasks between Doctor and Nursing/Staff based on consultation complexity.

### Workflow Pipeline:
1. **Consultation Completed Webhook**: Triggered when a doctor signs off on a prescription with the field `followUpRequired: true`.
2. **Assignee Branch (If-Else Node)**:
   - **Condition**: `followUpAssignee === "doctor"`
     - **True**: Schedules reminders for the doctor to review the case file every **3 days**.
   - **Condition**: `followUpAssignee === "staff"`
     - **True**: Adds a checklist task to the Nursing Station queue (Staff Dashboard) and triggers a weekly status review email to the doctor.
3. **Auto-Escalate (Wait Node)**: If a follow-up is not marked "completed" within 5 days, sends a warning push notification to the Department Admin.

---

## 5. 🧪 Lab Report Workflow

### Purpose:
Integrates laboratory test uploads with patient records, triggers AI explanations, and notifies clinicians.

### Workflow Pipeline:
1. **File Upload Hook**: Triggered when lab technician uploads a new report.
2. **Database Record Creation**: Saves file URL and updates test status to `completed`.
3. **Gemini AI Analysis Node**:
   - Sends the report results to Google Gemini API.
   - **Prompt**: *"Translate these clinical lab findings into simple, reassuring Telugu and English for the patient. Highlight any critical ranges but include a clear disclaimer to consult their doctor."*
4. **Store AI Output**: Saves the resulting Telugu text in `labReports.aiExplanation`.
5. **Double Notification**: Pushes notifications to both the Patient (for their reading) and the Doctor (for approval/review).

---

## 6. 📦 Medicine Inventory Workflow

### Purpose:
Ensures the hospital pharmacy never runs out of crucial medicines by tracking stock fluctuations and expiry timelines.

### Workflow Pipeline:
1. **Stock Change Trigger**: Backend triggers this when a pharmacist dispenses medicines.
2. **Threshold Condition Check (If-Else Node)**:
   - Checks if `unitsAvailable <= minThreshold`.
   - Checks if `expiryDate` is within the next 30 days.
3. **Re-order Action**:
   - If stock is low: Generates an automatic Restock Request, pushes a warning card to the Pharmacy Dashboard, and emails the supplier.
   - If near expiry: Moves items to "Near Expiry Alert Queue" to be returned or disposed of safely.

---

## 7. 🤖 AI Customer Support Workflow

### Purpose:
Acts as the frontline triage agent, reading patient chat inputs, classifying symptoms, and invoking emergency protocols instantly.

### Workflow Pipeline:
1. **Chat Submission Webhook**: Receives the user message from the chatbot interface.
2. **Symptom Classifier (Gemini AI Node)**: Evaluates the text. Categorizes urgency as `CRITICAL`, `MODERATE`, or `GENERAL`.
3. **Switch Router Node**:
   - **CRITICAL**: Instantly routes to **1. Emergency Workflow** (Buzzer, SMS, Emergency queue).
   - **MODERATE/GENERAL**: Suggests the correct doctor specialty (e.g. Cardiologist for palpitations, Orthopedic for fractures) and forwards the scheduler link to the patient chat.
