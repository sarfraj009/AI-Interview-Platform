# AI-Powered Full-Stack Interview Platform
https://backend-production-19dbd7b7.up.railway.app/

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Railway-0B0D0E.svg?logo=railway)](https://backend-production-19dbd7b7.up.railway.app)
[![Spring Boot 3.2.5](https://img.shields.io/badge/Spring%20Boot-3.2.5-brightgreen.svg)](https://spring.io/projects/spring-boot)
[![Java 17](https://img.shields.io/badge/Java-17-orange.svg)](https://www.oracle.com/java/)
[![React 18](https://img.shields.io/badge/React-18-blue.svg)](https://react.dev/)
[![Vite 5](https://img.shields.io/badge/Vite-5-purple.svg)](https://vitejs.dev/)
[![Tailwind CSS 3](https://img.shields.io/badge/Tailwind%20CSS-3-38B2AC.svg)](https://tailwindcss.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Atlas%20%2F%20Local-green.svg)](https://www.mongodb.com/)
[![Google Gemini AI](https://img.shields.io/badge/AI-Google%20Gemini-4285F4.svg)](https://ai.google.dev/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

🚀 **Live App:** [https://backend-production-19dbd7b7.up.railway.app](https://backend-production-19dbd7b7.up.railway.app)

An enterprise-ready, full-stack AI Interview & Recruitment Platform built for candidates, recruiters, and administrators. The platform simulates high-stakes technical and behavioral interviews with real-time speech synthesis and speech-to-text recognition, evaluates answers across 5 dimensions using Google Gemini AI, parses PDF/DOCX resumes for ATS keyword compatibility, provides a sandboxed Monaco coding lab, curates preparation roadmaps, and manages recruiter hiring pipelines.

---

## 🌟 Key Features

### 1. 🎙️ Adaptive Voice & Text Mock Interviews
- **Multimodal Speech**: Browser-native Speech Synthesis (TTS) reads interview questions aloud; Web Speech Recognition (STT) transcribes spoken candidate answers in real time.
- **Adaptive Question Engine**: Gemini AI analyzes answers to identify demonstrated strengths vs. missing concepts and formulates context-aware follow-up questions.
- **Cheating & Focus Detection**: Browser visibility listeners, tab-switch warnings, and webcam video preview.
- **Dimensional Scorecard**: Evaluates Technical Correctness, Relevance, Completeness, Explanation Depth, and Communication Quality (0–100 scale).

### 2. 📄 ATS Resume Analyzer
- **Document Text Extraction**: Real backend parsing of PDF (`Apache PDFBox 2.0.31`) and DOCX (`Apache POI 5.2.5`) documents.
- **ATS Compatibility Gauge**: Calculates match percentages against target job descriptions and extracts categorized technical skills.
- **Bullet Point Rewriting**: Suggests high-impact action-verb improvements using the Google XYZ formula (`Accomplished [X] as measured by [Y] by doing [Z]`).
- **Targeted Question Generator**: Generates 5 custom interview questions based on the candidate's actual projects and experience.

### 3. 💻 Sandboxed Coding Assessment Lab
- **Monaco Code Editor**: VS Code-powered editor supporting syntax highlighting, indentation, and multiple languages (JavaScript, Python).
- **Subprocess Sandbox**: Candidate code executes in an isolated environment with strict 3-second timeouts, memory caps, and stdin/stdout pipes.
- **Automated Test Validation**: Evaluates sample and hidden test cases, returning runtime execution duration, memory metrics, and compiler logs.

### 4. 🗺️ Personalized Learning Roadmap
- **Curriculum Generator**: Creates a structured 4-week preparation plan customized to the candidate's target role and identified interview weaknesses.
- **MongoDB Persistence**: Candidates toggle milestone checkboxes; progress percentages and task states persist seamlessly across sessions.

### 5. 📚 15+ Tech Question Banks
- **500+ Curated Questions**: Covering JavaScript, React, Node.js, Java, Python, SQL, DSA, System Design, Operating Systems, DBMS, Networks, OOP, and HR.
- **Study Tools**: Category filters, difficulty tiers, bookmarking, model answer outlines, and random question flashcard drills.

### 6. 👔 Recruiter Command Center
- **Job Requisitions**: Post, manage, and close job openings with required skills and experience levels.
- **Candidate Invitations**: Dispatch personalized interview invitation links with custom difficulties (Easy, Medium, Hard, Adaptive).
- **Evaluation Transcript Audit**: Inspect detailed question-by-question scoring and audio transcripts.
- **Hiring Pipeline**: Update workflow statuses (`PENDING`, `REVIEWING`, `SHORTLISTED`, `OFFERED`, `REJECTED`) with recruiter notes.

### 7. 🛡️ Administrator Security Cockpit
- **Platform Health & Metrics**: Live counters for total registered users, completed interviews, coding submissions, and resumes analyzed.
- **Role Moderation**: Upgrade or downgrade user roles (`ROLE_CANDIDATE`, `ROLE_RECRUITER`, `ROLE_ADMIN`) with server-side authorization.
- **Security Audit Logs**: Chronological immutable log tracking user logins, role modifications, and admin actions.

---

## 🏛 Architecture & Tech Stack

```text
ai-interview-platform/
├── backend/
│   ├── src/main/java/com/aiinterview/
│   │   ├── config/          # Spring Security, JWT Filter, CORS, Mongo Config
│   │   ├── controller/      # REST Endpoints (Auth, Interview, Coding, Resume, Recruiter, Admin, Analytics)
│   │   ├── model/           # MongoDB Entities (User, Session, CodingProblem, Roadmap, etc.)
│   │   ├── repository/      # Spring Data MongoDB Repositories
│   │   └── service/         # Business Logic, Sandboxed Sandbox, PDF/DOCX Parser, Gemini AI
│   ├── src/test/java/       # Automated Unit & Integration Tests (8/8 passing)
│   ├── pom.xml              # Maven Build Configuration
│   └── .env.example         # Backend Configuration Reference
├── frontend/
│   ├── src/
│   │   ├── components/      # Common UI (WebcamFeed, ProgressBar)
│   │   ├── context/         # AuthContext (JWT state, session persistence)
│   │   ├── views/           # LandingPage, Candidate, Recruiter & Admin Dashboards
│   │   ├── App.jsx          # Main Navigation, Routing & Role Switcher
│   │   └── index.css        # Glassmorphism tokens & animations
│   ├── package.json         # React 18, Vite 5, Tailwind CSS, Monaco Editor, Recharts
│   └── .env.example         # Frontend Configuration Reference
```

---

## 🚀 Getting Started

### Prerequisites
- **Java 17+** (OpenJDK or Oracle)
- **Apache Maven 3.8+**
- **Node.js 18+** & **npm 9+**
- **MongoDB** (Local daemon on `localhost:27017` or MongoDB Atlas URI)
- **Python 3.10+** (Optional: for Python coding sandbox execution)

---

### Step 1: Backend Setup & Run

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Configure environment variables (copy from template):
   ```bash
   cp .env.example .env
   ```
   *(Or set environment variables `GEMINI_API_KEY`, `SPRING_DATA_MONGODB_URI`, etc.)*

3. Run automated tests to verify your environment:
   ```bash
   mvn test
   ```
   *(Expected output: `BUILD SUCCESS`, 8/8 tests pass)*

4. Launch the Spring Boot application:
   ```bash
   mvn spring-boot:run
   ```
   *The backend starts at `http://localhost:8080`.*

---

### Step 2: Frontend Setup & Run

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Build production bundle (or run developer server):
   ```bash
   npm run build     # Verify zero bundling errors
   npm run dev       # Start development server
   ```
   *The frontend starts at `http://localhost:5173`.*

---

## 🔌 Core REST API Contracts

| Method | Endpoint | Description | Auth Required |
|:---|:---|:---|:---|
| `POST` | `/api/auth/register` | Register a new Candidate or Recruiter | No |
| `POST` | `/api/auth/login` | Authenticate with email/password; returns JWT | No |
| `GET` | `/api/auth/me` | Fetch currently authenticated user session | Yes |
| `POST` | `/api/auth/forgot-password` | Request password reset token | No |
| `POST` | `/api/auth/reset-password` | Reset password using verified token | No |
| `POST` | `/api/interviews/start` | Initialize AI mock interview session | Yes |
| `POST` | `/api/interviews/submit-answer`| Submit verbal/typed answer, get follow-up | Yes |
| `GET` | `/api/interviews/{id}/report` | Retrieve dimensional AI evaluation report | Yes |
| `POST` | `/api/resumes/analyze` | Upload PDF/DOCX resume + job description | Yes |
| `GET` | `/api/resumes` | List candidate's uploaded resume analyses | Yes |
| `GET` | `/api/coding/problems` | List coding problems with difficulty filters | Yes |
| `POST` | `/api/coding/submissions` | Submit code for sandboxed execution | Yes |
| `GET` | `/api/roadmaps` | Retrieve or generate 4-week learning roadmap | Yes |
| `PATCH` | `/api/roadmaps/{id}/tasks/{taskId}` | Toggle milestone completion checkbox | Yes |
| `GET` | `/api/questions` | Filter question bank across 15+ domains | Yes |
| `POST` | `/api/questions/{id}/bookmark` | Toggle bookmark status for quick revision | Yes |
| `GET` | `/api/analytics/dashboard` | Aggregated scores, trends & KPIs | Yes |
| `GET` | `/api/analytics/export` | Download CSV performance report | Yes |
| `GET` | `/api/recruiter/jobs` | List recruiter's job requisitions | Recruiter / Admin |
| `POST` | `/api/recruiter/jobs` | Create a new job requisition | Recruiter / Admin |
| `POST` | `/api/recruiter/invite` | Send candidate interview invitation | Recruiter / Admin |
| `PATCH` | `/api/recruiter/invitations/{id}/status` | Update candidate pipeline status | Recruiter / Admin |
| `GET` | `/api/admin/users` | List all registered users | Admin only |
| `PATCH` | `/api/admin/users/{id}/role` | Promote/demote user security roles | Admin only |
| `GET` | `/api/admin/audit-logs` | Retrieve immutable security audit records | Admin only |

---

## ⚙️ Environment Configuration

### Backend (`application.yml` / Environment Variables)

| Variable | Description | Default |
|:---|:---|:---|
| `SERVER_PORT` | Port for the backend API | `8080` |
| `SPRING_DATA_MONGODB_URI` | MongoDB connection string | `mongodb://localhost:27017/ai-interview` |
| `APP_JWT_SECRET` | 256-bit Hex secret key for HS256 tokens | *(Pre-configured secure default)* |
| `APP_JWT_EXPIRATION_MS` | JWT token lifetime in milliseconds | `86400000` (24 hours) |
| `GEMINI_API_KEY` | Google Gemini API key from AI Studio | *(Graceful mock fallback if unset)* |
| `GEMINI_MODEL` | Gemini AI model identifier | `gemini-1.5-flash` |

### Frontend (`.env`)

| Variable | Description | Default |
|:---|:---|:---|
| `VITE_API_BASE_URL` | Base URL for Spring Boot backend | `http://localhost:8080` |

---

## 🔒 Security & Privacy Practices

1. **Zero Plaintext Secrets**: Passwords hashed using Spring Security `BCryptPasswordEncoder`. JWT tokens signed with HS256.
2. **Server-Side Role Checks**: Recruiter and Admin endpoints are secured at the controller level using `@PreAuthorize` and role checks.
3. **Execution Sandbox**: Candidate code runs in separate child processes with execution timeouts (3000ms) and never has access to the Spring Boot JVM memory space.
4. **Prompt Injection Protection**: Uploaded resume text is sanitized and enclosed in structured JSON delimiters before sending to Gemini AI.
5. **Graceful Service Fallbacks**: When an external API key is not present or rate-limited, the platform employs deterministic evaluation heuristics so the interview never crashes.

---

## 📄 License
This project is licensed under the MIT License.
