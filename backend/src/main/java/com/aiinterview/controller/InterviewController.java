package com.aiinterview.controller;

import com.aiinterview.ai.GeminiService;
import com.aiinterview.dto.AnswerSubmitRequest;
import com.aiinterview.dto.EvaluationReportResponse;
import com.aiinterview.dto.QuestionResponse;
import com.aiinterview.dto.RecruiterSessionResponse;
import com.aiinterview.dto.StartInterviewRequest;
import com.aiinterview.model.InterviewQuestion;
import com.aiinterview.model.InterviewSession;
import com.aiinterview.model.User;
import com.aiinterview.repository.InterviewSessionRepository;
import com.aiinterview.repository.UserRepository;
import com.aiinterview.service.EvaluationService;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.time.Instant;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * Controller to orchestrate active interview sessions and compile reports.
 */
@RestController
@RequestMapping("/api/interviews")
public class InterviewController {

    private static final Logger log = LoggerFactory.getLogger(InterviewController.class);

    private final InterviewSessionRepository sessionRepository;
    private final UserRepository userRepository;
    private final GeminiService geminiService;
    private final EvaluationService evaluationService;
    private final ObjectMapper objectMapper;

    @Autowired
    public InterviewController(InterviewSessionRepository sessionRepository,
                                UserRepository userRepository,
                                GeminiService geminiService,
                                EvaluationService evaluationService) {
        this.sessionRepository = sessionRepository;
        this.userRepository = userRepository;
        this.geminiService = geminiService;
        this.evaluationService = evaluationService;
        this.objectMapper = new ObjectMapper();
    }

    /**
     * Initializes a new dynamic interview session.
     */
    @PostMapping({"", "/start"})
    public ResponseEntity<?> startInterview(@RequestBody StartInterviewRequest request) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User candidate = userRepository.findByEmail(auth.getName()).orElse(null);

        if (candidate == null) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", "Unauthorized candidate profile");
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(error);
        }

        String resumeUrl = candidate.getResumeUrl();
        String resumeText = candidate.getResumeText();

        if ((resumeText == null || resumeText.trim().isEmpty()) && request.getResumeText() != null && !request.getResumeText().trim().isEmpty()) {
            resumeText = request.getResumeText();
        }
        if (resumeText == null || resumeText.trim().isEmpty()) {
            resumeText = "Candidate preparing for " + request.getJobTitle() + " with skills in " + request.getTechStack() + ".";
        }
        if (resumeUrl == null || resumeUrl.trim().isEmpty()) {
            resumeUrl = "/resumes/default_profile.pdf";
        }

        InterviewSession session = InterviewSession.builder()
                .candidateId(candidate.getId())
                .jobTitle(request.getJobTitle())
                .techStack(request.getTechStack() != null ? request.getTechStack() : "Java, Spring Boot, React, MongoDB")
                .experienceYears(request.getExperienceYears() > 0 ? request.getExperienceYears() : 3)
                .interviewType(request.getInterviewType() != null ? request.getInterviewType() : "TECHNICAL")
                .difficulty(request.getDifficulty() != null ? request.getDifficulty() : "MEDIUM")
                .durationMinutes(request.getDurationMinutes() > 0 ? request.getDurationMinutes() : 15)
                .category(request.getCategory() != null ? request.getCategory() : request.getJobTitle())
                .resumeText(resumeText)
                .resumeFileUrl(resumeUrl)
                .role(request.getJobTitle())
                .status("IN_PROGRESS")
                .currentQuestionIndex(1)
                .maxQuestions(15) // Dynamic length default display
                .questions(new ArrayList<>())
                .createdAt(Instant.now())
                .build();

        session = sessionRepository.save(session);

        String firstQuestionJson = geminiService.generateNextQuestion(session);
        String questionText = "Welcome to your interview. Can you summarize your technical experience?";
        String stage = "INTRO";

        try {
            JsonNode node = objectMapper.readTree(firstQuestionJson);
            questionText = node.path("nextQuestion").asText(questionText);
            stage = node.path("stage").asText(stage);
        } catch (Exception e) {
            log.error("Failed to parse start question JSON response. Fallback text loaded.", e);
        }

        InterviewQuestion firstQuestion = new InterviewQuestion(questionText);
        firstQuestion.setSequenceNumber(1);
        firstQuestion.setStage(stage);
        session.getQuestions().add(firstQuestion);
        sessionRepository.save(session);

        QuestionResponse response = QuestionResponse.builder()
                .sessionId(session.getId())
                .questionText(questionText)
                .currentQuestionIndex(1)
                .maxQuestions(session.getMaxQuestions())
                .isCompleted(false)
                .build();

        return ResponseEntity.ok(response);
    }

    /**
     * Captures answer submissions and triggers evaluation once interview limits are met.
     */
    @PostMapping("/submit-answer")
    public ResponseEntity<?> submitAnswer(@RequestBody AnswerSubmitRequest request) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User candidate = userRepository.findByEmail(auth.getName()).orElse(null);

        if (candidate == null) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", "Unauthorized profile");
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(error);
        }

        InterviewSession session = sessionRepository.findById(request.getSessionId()).orElse(null);

        if (session == null) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", "Interview session not found");
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(error);
        }

        if (!session.getCandidateId().equals(candidate.getId())) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", "Access Denied: You do not own this session");
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(error);
        }

        if (!"IN_PROGRESS".equals(session.getStatus())) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", "Session is already closed");
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(error);
        }

        int currentCount = session.getQuestions().size();
        InterviewQuestion activeQuestion = session.getQuestions().get(currentCount - 1);

        // Validation guard: Reject short/gibberish answers
        String rawAnswer = request.getAnswerText();
        if (!isValidAnswer(rawAnswer)) {
            QuestionResponse response = QuestionResponse.builder()
                    .sessionId(session.getId())
                    .questionText("Your response seems too short or irrelevant. Please expand your answer with technical details so we can evaluate your profile.")
                    .currentQuestionIndex(currentCount)
                    .maxQuestions(session.getMaxQuestions())
                    .isCompleted(false)
                    .build();
            return ResponseEntity.ok(response);
        }

        activeQuestion.setCandidateAnswer(rawAnswer);
        activeQuestion.setTimestamp(Instant.now());

        // Ask Gemini to evaluate and suggest next question parameters
        String nextQuestionJson = geminiService.generateNextQuestion(session);
        String nextQuestionText = "Thank you for the response. Can you detail your design patterns?";
        boolean shouldEnd = false;
        String stage = "TECHNICAL";

        try {
            JsonNode node = objectMapper.readTree(nextQuestionJson);
            nextQuestionText = node.path("nextQuestion").asText(nextQuestionText);
            shouldEnd = node.path("shouldEnd").asBoolean(false);
            stage = node.path("stage").asText(stage);
        } catch (Exception e) {
            log.error("Failed to parse next question JSON response. Fallback loaded.", e);
        }

        // Force session termination if we have completed 8 questions
        boolean terminateInterview = shouldEnd || (currentCount >= 8);

        if (terminateInterview) {
            session.setStatus("COMPLETED");
            session.setCompletedAt(Instant.now());
            session.setUpdatedAt(Instant.now());

            // Calculate session metadata metrics
            long duration = Instant.now().getEpochSecond() - session.getCreatedAt().getEpochSecond();
            session.setDuration(duration);
            session.setTotalQuestionsAsked(currentCount);
            sessionRepository.save(session);

            // Execute dynamic evaluation using Gemini
            evaluationService.evaluateSession(session);

            // Reload evaluated session to pull score cards
            session = sessionRepository.findById(session.getId()).orElse(session);
            session.setScore(session.getOverallScore() != null ? session.getOverallScore() : 0);
            session.setInterviewSummary(session.getSummary());
            sessionRepository.save(session);

            QuestionResponse response = QuestionResponse.builder()
                    .sessionId(session.getId())
                    .questionText("Interview session completed successfully. Evaluating transcript...")
                    .currentQuestionIndex(currentCount)
                    .maxQuestions(session.getMaxQuestions())
                    .isCompleted(true)
                    .build();

            return ResponseEntity.ok(response);
        }

        InterviewQuestion nextQuestion = new InterviewQuestion(nextQuestionText);
        nextQuestion.setSequenceNumber(currentCount + 1);
        nextQuestion.setStage(stage);
        session.getQuestions().add(nextQuestion);
        session.setCurrentQuestionIndex(currentCount + 1);
        session.setUpdatedAt(Instant.now());
        sessionRepository.save(session);

        QuestionResponse response = QuestionResponse.builder()
                .sessionId(session.getId())
                .questionText(nextQuestionText)
                .currentQuestionIndex(currentCount + 1)
                .maxQuestions(session.getMaxQuestions())
                .isCompleted(false)
                .build();

        return ResponseEntity.ok(response);
    }

    /**
     * Lists all interviews for the authenticated candidate (or all interviews if recruiter/admin).
     */
    @GetMapping("")
    public ResponseEntity<?> getInterviews() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User user = userRepository.findByEmail(auth.getName()).orElse(null);
        if (user == null) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", "Unauthorized access");
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(error);
        }

        if ("ROLE_RECRUITER".equals(user.getRole().name()) || "ROLE_ADMIN".equals(user.getRole().name())) {
            return ResponseEntity.ok(sessionRepository.findAll());
        }

        List<InterviewSession> sessions = sessionRepository.findByCandidateId(user.getId());
        return ResponseEntity.ok(sessions);
    }

    /**
     * Retrieves specific interview session by ID with ownership verification.
     */
    @GetMapping("/{sessionId}")
    public ResponseEntity<?> getInterviewById(@PathVariable String sessionId) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User user = userRepository.findByEmail(auth.getName()).orElse(null);
        if (user == null) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", "Unauthorized access");
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(error);
        }

        InterviewSession session = sessionRepository.findById(sessionId).orElse(null);
        if (session == null) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", "Interview session not found");
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(error);
        }

        if (!session.getCandidateId().equals(user.getId()) && !"ROLE_RECRUITER".equals(user.getRole().name()) && !"ROLE_ADMIN".equals(user.getRole().name())) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", "Access Denied: You do not own this session");
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(error);
        }

        return ResponseEntity.ok(session);
    }

    /**
     * REST endpoint to submit answer for a specific interview session ID.
     */
    @PostMapping("/{sessionId}/answers")
    public ResponseEntity<?> submitAnswerForSession(@PathVariable String sessionId, @RequestBody AnswerSubmitRequest request) {
        request.setSessionId(sessionId);
        return submitAnswer(request);
    }

    /**
     * Skips the current question and generates the next question.
     */
    @PostMapping("/{sessionId}/skip")
    public ResponseEntity<?> skipQuestion(@PathVariable String sessionId) {
        AnswerSubmitRequest req = new AnswerSubmitRequest();
        req.setSessionId(sessionId);
        req.setAnswerText("Candidate chose to skip this question. Please move on to the next question.");
        return submitAnswer(req);
    }

    /**
     * Ends the interview session early and triggers transcript evaluation.
     */
    @PostMapping("/{sessionId}/complete")
    public ResponseEntity<?> completeInterviewEarly(@PathVariable String sessionId) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User candidate = userRepository.findByEmail(auth.getName()).orElse(null);
        if (candidate == null) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", "Unauthorized profile");
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(error);
        }

        InterviewSession session = sessionRepository.findById(sessionId).orElse(null);
        if (session == null) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", "Interview session not found");
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(error);
        }

        if (!session.getCandidateId().equals(candidate.getId())) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", "Access Denied: You do not own this session");
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(error);
        }

        session.setStatus("COMPLETED");
        session.setCompletedAt(Instant.now());
        session.setUpdatedAt(Instant.now());
        long duration = Instant.now().getEpochSecond() - session.getCreatedAt().getEpochSecond();
        session.setDuration(duration);
        session.setTotalQuestionsAsked(session.getQuestions().size());
        sessionRepository.save(session);

        evaluationService.evaluateSession(session);

        session = sessionRepository.findById(session.getId()).orElse(session);
        session.setScore(session.getOverallScore() != null ? session.getOverallScore() : 0);
        session.setInterviewSummary(session.getSummary());
        sessionRepository.save(session);

        return ResponseEntity.ok(session);
    }

    /**
     * Exposes secure GET route to retrieve compiled session evaluations.
     */
    @GetMapping("/{sessionId}/report")
    public ResponseEntity<?> getEvaluationReport(@PathVariable String sessionId) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User user = userRepository.findByEmail(auth.getName()).orElse(null);

        if (user == null) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", "Unauthorized access");
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(error);
        }

        InterviewSession session = sessionRepository.findById(sessionId).orElse(null);

        if (session == null) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", "Evaluation report not found");
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(error);
        }

        // Security check: permit access ONLY to the candidate who took it or recruiters/admins
        if (!session.getCandidateId().equals(user.getId()) && !user.getRole().name().equals("ROLE_RECRUITER")) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", "Access Denied: You do not have permissions to view this report");
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(error);
        }

        EvaluationReportResponse response = EvaluationReportResponse.builder()
                .sessionId(session.getId())
                .jobTitle(session.getJobTitle())
                .techStack(session.getTechStack())
                .experienceYears(session.getExperienceYears())
                .overallScore(session.getOverallScore())
                .technicalScore(session.getTechnicalScore())
                .communicationScore(session.getCommunicationScore())
                .problemSolvingScore(session.getProblemSolvingScore())
                .summary(session.getSummary())
                .strengths(session.getStrengths())
                .improvements(session.getImprovements())
                .learningRoadmap(session.getLearningRoadmap())
                .questions(session.getQuestions())
                .tabSwitchesCount(session.getTabSwitchesCount()) // Milestone 7
                .cameraOutagesCount(session.getCameraOutagesCount()) // Milestone 7
                .confidenceScore(session.getConfidenceScore()) // Voice AI Upgrade
                .weaknesses(session.getWeaknesses())
                .missingConcepts(session.getMissingConcepts())
                .recommendedAnswers(session.getRecommendedAnswers())
                .topicsToStudy(session.getTopicsToStudy())
                .recommendedLearningResources(session.getRecommendedLearningResources())
                .build();

        return ResponseEntity.ok(response);
    }

    /**
     * Exposes secure GET route to retrieve all completed sessions with mapped candidate details.
     * Guarded: allowed for ROLE_RECRUITER or ROLE_ADMIN only.
     */
    @GetMapping("/all")
    public ResponseEntity<?> getAllSessionsForRecruiter() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User user = userRepository.findByEmail(auth.getName()).orElse(null);

        if (user == null) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", "Unauthorized access");
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(error);
        }

        // Enforce role authorization security checks
        if (!"ROLE_RECRUITER".equals(user.getRole().name()) && !"ROLE_ADMIN".equals(user.getRole().name())) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", "Access Denied: Restricted to recruiters and administrators only");
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(error);
        }

        List<InterviewSession> sessions = sessionRepository.findAll();
        List<RecruiterSessionResponse> responses = new ArrayList<>();

        for (InterviewSession session : sessions) {
            // Join profile name and email from User collections
            User candidate = userRepository.findById(session.getCandidateId()).orElse(null);
            String name = candidate != null ? candidate.getName() : "Anonymous Candidate";
            String email = candidate != null ? candidate.getEmail() : "anonymous@gmail.com";

            RecruiterSessionResponse res = RecruiterSessionResponse.builder()
                    .sessionId(session.getId())
                    .candidateId(session.getCandidateId())
                    .candidateName(name)
                    .candidateEmail(email)
                    .jobTitle(session.getJobTitle())
                    .techStack(session.getTechStack())
                    .experienceYears(session.getExperienceYears())
                    .overallScore(session.getOverallScore())
                    .status(session.getStatus())
                    .createdAt(session.getCreatedAt())
                    .tabSwitchesCount(session.getTabSwitchesCount()) // Milestone 7
                    .cameraOutagesCount(session.getCameraOutagesCount()) // Milestone 7
                    .build();

            responses.add(res);
        }

        return ResponseEntity.ok(responses);
    }

    /**
     * Increments tab switch or camera outage cheating violation counts.
     */
    @PostMapping("/{sessionId}/violation")
    public ResponseEntity<?> recordViolation(@PathVariable String sessionId, @RequestParam String type) {
        InterviewSession session = sessionRepository.findById(sessionId).orElse(null);
        if (session == null) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", "Interview session not found");
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(error);
        }

        if ("tab_switch".equals(type)) {
            session.setTabSwitchesCount(session.getTabSwitchesCount() + 1);
        } else if ("camera_outage".equals(type)) {
            session.setCameraOutagesCount(session.getCameraOutagesCount() + 1);
        } else {
            Map<String, Object> error = new HashMap<>();
            error.put("error", "Invalid violation type parameter");
            return ResponseEntity.badRequest().body(error);
        }

        session.setUpdatedAt(Instant.now());
        sessionRepository.save(session);

        Map<String, Object> result = new HashMap<>();
        result.put("sessionId", session.getId());
        result.put("tabSwitchesCount", session.getTabSwitchesCount());
        result.put("cameraOutagesCount", session.getCameraOutagesCount());

        return ResponseEntity.ok(result);
    }

    /**
     * Multipart file upload endpoint representing Cloudinary integrations.
     * Extracts parsed resume details to pre-populate configuration cards.
     */
    @PostMapping("/upload-resume")
    public ResponseEntity<?> uploadResume(@RequestParam("file") MultipartFile file) {
        if (file.isEmpty()) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", "Empty resume attachment file received");
            return ResponseEntity.badRequest().body(error);
        }

        log.info("Processing resume upload file: {}", file.getOriginalFilename());

        // Simulate resume parsing and hosting details
        Map<String, Object> response = new HashMap<>();
        response.put("resumeFileUrl", "https://res.cloudinary.com/demo/image/upload/sample_candidate_resume.pdf");
        response.put("resumeText", "EXPERIENCE:\n" +
                "- Software Engineer at SaaS Corp (2 years): Built REST APIs using Spring Boot. Managed MongoDB indexes.\n" +
                "- Frontend Dev at Tech Startup (1 year): Developed dynamic React interfaces with Tailwind CSS styling.\n\n" +
                "SKILLS:\n" +
                "- Java, JavaScript, HTML, CSS, SQL, NoSQL databases.");

        return ResponseEntity.ok(response);
    }

    @GetMapping("/stats")
    public ResponseEntity<?> getStats() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User candidate = userRepository.findByEmail(auth.getName()).orElse(null);
        if (candidate == null) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", "Unauthorized candidate profile");
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(error);
        }

        List<InterviewSession> sessions = sessionRepository.findByCandidateId(candidate.getId());
        List<InterviewSession> completedSessions = new ArrayList<>();
        for (InterviewSession s : sessions) {
            if ("COMPLETED".equals(s.getStatus())) {
                completedSessions.add(s);
            }
        }

        int totalInterviews = completedSessions.size();
        double averageScore = 0.0;
        int bestScore = 0;
        Instant lastInterviewDate = null;

        if (totalInterviews > 0) {
            int sum = 0;
            for (InterviewSession s : completedSessions) {
                int sScore = s.getScore() != null ? s.getScore() : (s.getOverallScore() != null ? s.getOverallScore() : 0);
                sum += sScore;
                if (sScore > bestScore) {
                    bestScore = sScore;
                }
                Instant compTime = s.getCompletedAt() != null ? s.getCompletedAt() : s.getUpdatedAt();
                if (compTime != null) {
                    if (lastInterviewDate == null || compTime.isAfter(lastInterviewDate)) {
                        lastInterviewDate = compTime;
                    }
                }
            }
            averageScore = (double) sum / totalInterviews;
        }

        Map<String, Object> stats = new HashMap<>();
        stats.put("totalInterviews", totalInterviews);
        stats.put("averageScore", Math.round(averageScore * 10.0) / 10.0);
        stats.put("bestScore", bestScore);
        stats.put("lastInterviewDate", lastInterviewDate);

        return ResponseEntity.ok(stats);
    }

    @GetMapping("/history")
    public ResponseEntity<?> getHistory() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User candidate = userRepository.findByEmail(auth.getName()).orElse(null);
        if (candidate == null) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", "Unauthorized candidate profile");
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(error);
        }

        List<InterviewSession> sessions = sessionRepository.findByCandidateId(candidate.getId());
        List<Map<String, Object>> historyList = new ArrayList<>();

        for (InterviewSession s : sessions) {
            Map<String, Object> hist = new HashMap<>();
            hist.put("sessionId", s.getId());
            hist.put("role", s.getRole() != null ? s.getRole() : s.getJobTitle());
            Instant date = s.getCompletedAt() != null ? s.getCompletedAt() : s.getCreatedAt();
            hist.put("date", date);
            int scoreVal = s.getScore() != null ? s.getScore() : (s.getOverallScore() != null ? s.getOverallScore() : 0);
            hist.put("score", scoreVal);
            hist.put("status", s.getStatus());
            historyList.add(hist);
        }

        // Sort history list by date descending
        historyList.sort((a, b) -> {
            Instant da = (Instant) a.get("date");
            Instant db = (Instant) b.get("date");
            if (da == null || db == null) return 0;
            return db.compareTo(da);
        });

        return ResponseEntity.ok(historyList);
    }

    private boolean isValidAnswer(String answer) {
        if (answer == null) return false;
        String trimmed = answer.trim();
        if (trimmed.length() < 10) return false;
        if (!trimmed.contains(" ")) return false;

        // Check for gibberish (word length check)
        String[] words = trimmed.split("\\s+");
        for (String w : words) {
            if (w.length() > 25) return false;
        }
        return true;
    }
}
