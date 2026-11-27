# CAMPYX — The Campus Intelligence Engine

> **From Campus Problems to Predictive Solutions.**  
> An intelligent campus operations and infrastructure intelligence platform that empowers students to report issues seamlessly and equips campus administrators with explainable risk analytics powered by AI.

---

## 📌 Overview

**CAMPYX** transforms campus grievance redressal from a reactive ticketing system into a predictive operations powerhouse. Built for university administrations, facility managers, and students, CAMPYX connects real-time student reports with **PredictIQ**—an explainable risk intelligence engine that forecasts recurring failures, maintenance bottlenecks, and infrastructure vulnerabilities before they escalate.

---

## ✨ Key Features

### 🎓 For Students
- **Smart Issue Reporting:** Submit detailed complaints with location, department tagging, priority scoring, and rich descriptions.
- **Track Complaint Lifecycle:** Live status tracking (`Reported` ➔ `In Triage` ➔ `Investigating` ➔ `Action Scheduled` ➔ `Resolved`).
- **Student Dashboard:** Quick overview of recent submissions, resolution times, and active campus notices.
- **Personalized Profile:** Manage campus affiliation, residence hall/building, and alert preferences.

### 🏛️ For Campus Operations & Administrators
- **Operations Dashboard:** Real-time visibility into overall Campus Health, active breakdown alerts, resolution SLA compliance, and cross-department workloads.
- **Complaint Management Workspace:** Filter, triage, assign, update priority, and schedule repairs with audit logging.
- **PredictIQ Risk Engine:** Explainable AI analytics predicting failure clusters, recurring hot-spots, and structural degradation across academic blocks and hostels.
- **Department Performance Metrics:** Deep analytics on team velocity, backlogs, and resolution efficiency across Facilities, Electrical, IT, Plumbing, and Security.

---

## 🛠️ Tech Stack

- **Frontend:** [React 19](https://react.dev/), [TypeScript](https://www.typescriptlang.org/), [Vite](https://vite.dev/)
- **Styling & UI:** [Tailwind CSS v4](https://tailwindcss.com/), [Motion (Framer Motion)](https://motion.dev/), [Lucide React](https://lucide.react.dev/)
- **Data Visualization:** [Recharts](https://recharts.org/)
- **AI / LLM Integration:** [@google/genai](https://github.com/google-gemini/generative-ai-js) (Google Gemini API)
- **Backend / Mock Services:** Express & TypeScript client services with local persistence & demo datasets

---

## 🚀 Getting Started

### Prerequisites

Ensure you have the following installed:
- [Node.js](https://nodejs.org/) (version 18+ or 20+ recommended)
- `npm` or `pnpm` / `yarn`

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/your-username/campyx.git
   cd campyx
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure Environment Variables:**
   Create a `.env.local` file in the root directory and add your Gemini API Key:
   ```env
   GEMINI_API_KEY=your_google_gemini_api_key_here
   ```

4. **Start the development server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser to view the application.

---

## 📜 Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Starts the Vite dev server on port `3000` (`--host 0.0.0.0`) |
| `npm run build` | Compiles TypeScript and creates an optimized production build in `dist/` |
| `npm run preview` | Runs a local web server serving the production build |
| `npm run lint` | Runs TypeScript type checking (`tsc --noEmit`) |
| `npm run clean` | Cleans up the `dist` directory and build artifacts |

---

## 📁 Project Structure

```text
campyx/
├── src/
│   ├── components/         # Reusable UI & layout components (AppShell, Drawers, Toasts, etc.)
│   ├── context/            # Global state (CampyxContext - users, complaints, health metrics)
│   ├── pages/              # Views (Landing, Login, Student & Admin Dashboards, PredictIQ, etc.)
│   ├── services/           # Data services, Gemini AI integration, and mock datasets
│   ├── types/              # TypeScript interfaces and models
│   ├── App.tsx             # Root routing and application layout
│   └── main.tsx            # React application entry point
├── public/                 # Static assets and icons
├── index.html              # HTML template
├── package.json            # Project dependencies and scripts
├── vite.config.ts          # Vite configuration
└── README.md               # Project documentation
```

---

## 👥 Demo Personas

CAMPYX comes with built-in instant demo personas so you can test both viewpoints without backend setup:
- **Student Persona:** Access student reporting tools and personal complaint histories.
- **Operations Admin Persona:** Access PredictIQ predictive analytics, administrative queues, and resolution pipelines.

---

## 📄 License

This project is licensed under the [MIT License](LICENSE).
