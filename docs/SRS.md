# Software Requirements Specification (SRS) - AI Interview Platform

## 1. Introduction
This document defines the requirements for a production-ready AI Interview Platform designed to automate and streamline the corporate recruitment process.

## 2. Key Modules & Scope
The platform provides a complete recruiter and candidate recruitment ecosystem:

```text
├── Recruiter Portal
│   ├── Create Interviews (Job Title, Tech Stack, Experience level)
│   ├── Manage Candidates (Leaderboard, Resume analysis)
│   └── View Evaluation Reports (Detailed score per category, full transcripts)
│
└── Candidate Portal
    ├── Resume Upload & Parsing
    ├── Interactive AI-Driven Interview Interface (Webcam, Mic, Dynamic prompts)
    └── Results & Development Roadmap
```

## 3. User Roles
- **Recruiter**: Configures job requirements, generates unique interview codes, and reviews detailed scoring metrics and analytics.
- **Candidate**: Accesses the platform via invitation codes, completes webcam/voice-verified interviews, and reviews performance feedback.

## 4. Key Functional Requirements
- **Secure Authentication**: Multi-role JWT authentication setup to separate Recruiter and Candidate operations.
- **Interactive AI Recruiter Engine**: Dynamic interviewer context that evaluates prior user transcripts and poses relevant technical/HR follow-ups rather than plain Q&A.
- **Verification & Analytics**: Real-time evaluation breakdown assessing communication skills, technical correctness, logic/problem solving, and behavioral alignment.

## 5. Non-Functional Requirements
- **Security**: Secure transmission of audio/video packets, token-based APIs, and encryption of PII candidate data.
- **Performance**: API responses for dynamic prompt evaluation within < 2 seconds.
- **Design system**: Dark-mode focused responsive layouts supporting screen widths from 375px up to Ultra-Wide screens.
