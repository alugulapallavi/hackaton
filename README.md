# MediVerse AI - Intelligent Hospital Ecosystem

MediVerse AI is a production-quality, AI-powered hospital customer support and workflow automation ecosystem. It integrates multiple dashboards (Patient, Doctor, Staff, Pharmacy, Lab, Admin) with symptom triage chatbots, multilingual speech translation, emergency management, laboratory report generation, and n8n background automation workflows.

---

## 📂 Project Structure

```
mediVerse-ai/
 ├── frontend/               # React + Vite Client
 │    ├── src/
 │    │    ├── components/
 │    │    ├── App.jsx       # Global State, Voice Translation, and Role Dashboards
 │    │    ├── main.jsx      # React Entrypoint
 │    │    └── index.css     # Premium Custom CSS Stylesheet
 │    ├── index.html
 │    ├── package.json
 │    └── vite.config.js
 ├── backend/                # Express.js + Mongoose Node Server
 │    ├── models.js          # Mongoose collections schemas
 │    ├── server.js          # REST endpoints, JWT authentication & Mock failovers
 │    └── package.json
 ├── n8n/                    # n8n background automation workflows
 │    ├── workflows.json     # Importable JSON configurations
 │    └── workflows_guide.md # Pipeline definitions & hooks mapping
 └── README.md               # Setup Guide
```

---

## ⚡ Setup & Run Instructions

### Prerequisites
- Node.js (v18+)
- MongoDB (Optional, backend switches to fully working **in-memory database fallback** if MongoDB is offline)

### 1. Launch the Backend Server
```bash
cd backend
npm install
npm run dev
```
*The server will run on `http://localhost:5001`. If MongoDB is not running, it will automatically log a warning and seed an in-memory database so the app can be tested immediately.*

### 2. Launch the Frontend Application
```bash
cd ../frontend
npm install
npm run dev
```
*The dev server will boot on `http://localhost:3000`. Open the URL in your browser.*

---

## 🔑 Demo Bypass Logins (Pre-seeded Users)

For rapid hackathon testing and validation, you can click on the fast-login buttons in the sidebar or use the following pre-seeded credentials:

| Dashboard Role | Login Email | Password |
| :--- | :--- | :--- |
| **Patient** | `patient@mediverse.com` | `password123` |
| **Doctor** | `doctor@mediverse.com` | `password123` |
| **Staff** | `staff@mediverse.com` | `password123` |
| **Pharmacy** | `pharmacy@mediverse.com` | `password123` |
| **Laboratory** | `lab@mediverse.com` | `password123` |
| **Admin** | `admin@mediverse.com` | `password123` |

---

## 🤖 AI & Intelligent Features Implemented

1. **Symptom Chatbot Triage**: 
   - Type general complaints (e.g. *fever, headache, bone fracture*). The bot recommends specialists.
   - Type critical complaints (e.g. *chest pain, breathless*). The chatbot flags an emergency, inserts the patient into the emergency queue, broadcasts an alert to doctor dashboards, and rings the emergency sound buzzer.
2. **Telugu <-> English Voice Translation Simulator**:
   - Inside the Doctor Dashboard, test the voice consultation module. Click the simulator to hear/see real-time translations of Telugu speech inputs into English medical logs, and English doctor replies translated back to Telugu audio output.
3. **AI Lab Report Explanatory Card**:
   - Inside the Patient Dashboard, select any Lab Report (e.g., Lipid Profile) and click **Explain with AI**. The system displays a simplified breakdown of high-risk metrics in Telugu with an appropriate medical disclaimer.
4. **Pharmacy Inventory stock forecasting**:
   - Shows stock alerts for low-capacity items and displays an AI-forecasted seasonal medicine demand graph.
