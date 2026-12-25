# AI Interview Platform

A production-ready, SaaS-enabled Automated Recruitment & AI Interview Platform. Designed with clean code practices, modular scalability, and modern high-fidelity aesthetics.

---

## 🏗 System Architecture

The project is structured as a decoupled monorepo containing:
- **`backend`**: Spring Boot API with MongoDB persistence, Spring Security + JWT authentication, and Google Gemini AI model integration.
- **`frontend`**: Single Page Application built on React, Vite, and Tailwind CSS.
- **`docs`**: Specifications, Architecture diagrams, Database designs, and API contracts.

```text
ai-interview-platform/
├── backend/          # Spring Boot Application (Java)
├── frontend/         # React Application (Vite + Tailwind CSS)
└── docs/             # Documentation (README, SRS, DB Design)
```

---

## 🚀 Setup & Running Locally

### Prerequisites
- **Java 17** or higher
- **Maven 3.8+**
- **Node.js v18+** & **npm v9+**
- **MongoDB** (Local instance or Atlas connection string)

### Starting the Backend
1. Navigate to the `backend/` directory:
   ```bash
   cd backend
   ```
2. Build the project using Maven:
   ```bash
   mvn clean install
   ```
3. Run the application:
   ```bash
   mvn spring-boot:run
   ```
   *The server starts by default on `http://localhost:8080`.*

### Starting the Frontend
1. Navigate to the `frontend/` directory:
   ```bash
   cd frontend
   ```
2. Install the node packages:
   ```bash
   npm install
   ```
3. Run the developer build command:
   ```bash
   npm run dev
   ```
   *The application will open on `http://localhost:5173`.*

---

## 🛠 Features Plan
- **Milestone 1**: Project Setup & Verification Flow
- **Milestone 2**: Authentication & JWT Flow (Candidate / Recruiter Roles)
- **Milestone 3**: AI Prompting & Question Generating Engine
- **Milestone 4**: Interactive Recording Screen (Video, Audio & Context integration)
- **Milestone 5**: Evaluation & Comprehensive Reports
- **Milestone 6**: Recruiter Dashboard, Analytics & Candidate Leaderboards
- **Milestone 7**: Advanced Monitoring (Cheating prevention, Voice synthesis, Cloud Storage)
