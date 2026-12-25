package com.aiinterview.controller;

import com.aiinterview.model.CodingSubmission;
import com.aiinterview.model.InterviewSession;
import com.aiinterview.model.ResumeAnalysis;
import com.aiinterview.model.User;
import com.aiinterview.repository.CodingSubmissionRepository;
import com.aiinterview.repository.InterviewSessionRepository;
import com.aiinterview.repository.ResumeAnalysisRepository;
import com.aiinterview.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/analytics")
public class AnalyticsController {

    private final InterviewSessionRepository sessionRepository;
    private final CodingSubmissionRepository submissionRepository;
    private final ResumeAnalysisRepository resumeRepository;
    private final UserRepository userRepository;

    @Autowired
    public AnalyticsController(InterviewSessionRepository sessionRepository,
                               CodingSubmissionRepository submissionRepository,
                               ResumeAnalysisRepository resumeRepository,
                               UserRepository userRepository) {
        this.sessionRepository = sessionRepository;
        this.submissionRepository = submissionRepository;
        this.resumeRepository = resumeRepository;
        this.userRepository = userRepository;
    }

    @GetMapping("/dashboard")
    public ResponseEntity<?> getCandidateDashboardAnalytics() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User candidate = userRepository.findByEmail(auth.getName()).orElse(null);
        if (candidate == null) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", "Unauthorized access");
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(error);
        }

        List<InterviewSession> allSessions = sessionRepository.findByCandidateId(candidate.getId());
        List<InterviewSession> completed = allSessions.stream()
                .filter(s -> "COMPLETED".equals(s.getStatus()))
                .collect(Collectors.toList());

        List<CodingSubmission> codingSubmissions = submissionRepository.findByCandidateIdOrderByCreatedAtDesc(candidate.getId());
        List<ResumeAnalysis> resumes = resumeRepository.findByCandidateIdOrderByCreatedAtDesc(candidate.getId());

        int totalInterviews = completed.size();
        double avgScore = 0.0;
        int technicalSum = 0;
        int commSum = 0;
        int psSum = 0;

        List<Map<String, Object>> scoreTrend = new ArrayList<>();
        for (InterviewSession s : completed) {
            int sc = s.getOverallScore() != null ? s.getOverallScore() : (s.getScore() != null ? s.getScore() : 0);
            avgScore += sc;
            technicalSum += (s.getTechnicalScore() != null ? s.getTechnicalScore() : sc);
            commSum += (s.getCommunicationScore() != null ? s.getCommunicationScore() : sc);
            psSum += (s.getProblemSolvingScore() != null ? s.getProblemSolvingScore() : sc);

            Map<String, Object> trendItem = new HashMap<>();
            trendItem.put("id", s.getId());
            trendItem.put("date", s.getCompletedAt() != null ? s.getCompletedAt() : s.getCreatedAt());
            trendItem.put("role", s.getJobTitle());
            trendItem.put("overall", sc);
            trendItem.put("technical", s.getTechnicalScore() != null ? s.getTechnicalScore() : sc);
            trendItem.put("communication", s.getCommunicationScore() != null ? s.getCommunicationScore() : sc);
            scoreTrend.add(trendItem);
        }

        if (totalInterviews > 0) {
            avgScore = Math.round((avgScore / totalInterviews) * 10.0) / 10.0;
        }

        long codingAccepted = codingSubmissions.stream().filter(c -> "ACCEPTED".equals(c.getStatus())).count();
        int latestAtsScore = resumes.isEmpty() ? 0 : resumes.get(0).getAtsScore();

        Map<String, Object> data = new HashMap<>();
        data.put("totalInterviews", totalInterviews);
        data.put("averageScore", avgScore);
        data.put("technicalAverage", totalInterviews > 0 ? Math.round((double) technicalSum / totalInterviews) : 0);
        data.put("communicationAverage", totalInterviews > 0 ? Math.round((double) commSum / totalInterviews) : 0);
        data.put("problemSolvingAverage", totalInterviews > 0 ? Math.round((double) psSum / totalInterviews) : 0);
        data.put("codingTotalSubmissions", codingSubmissions.size());
        data.put("codingAccepted", codingAccepted);
        data.put("latestResumeAtsScore", latestAtsScore);
        data.put("scoreTrend", scoreTrend);

        return ResponseEntity.ok(data);
    }

    @GetMapping("/history")
    public ResponseEntity<?> getFilteredHistory(
            @RequestParam(value = "jobRole", required = false) String jobRole,
            @RequestParam(value = "interviewType", required = false) String interviewType) {

        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User candidate = userRepository.findByEmail(auth.getName()).orElse(null);
        if (candidate == null) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", "Unauthorized access");
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(error);
        }

        List<InterviewSession> sessions = sessionRepository.findByCandidateId(candidate.getId());

        List<InterviewSession> filtered = sessions.stream()
                .filter(s -> jobRole == null || jobRole.equalsIgnoreCase("ALL") || (s.getJobTitle() != null && s.getJobTitle().equalsIgnoreCase(jobRole)))
                .filter(s -> interviewType == null || interviewType.equalsIgnoreCase("ALL") || (s.getInterviewType() != null && s.getInterviewType().equalsIgnoreCase(interviewType)))
                .sorted((a, b) -> {
                    Instant da = a.getCompletedAt() != null ? a.getCompletedAt() : a.getCreatedAt();
                    Instant db = b.getCompletedAt() != null ? b.getCompletedAt() : b.getCreatedAt();
                    if (da == null || db == null) return 0;
                    return db.compareTo(da);
                })
                .collect(Collectors.toList());

        return ResponseEntity.ok(filtered);
    }

    @GetMapping("/export")
    public ResponseEntity<byte[]> exportCsvReport() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User user = userRepository.findByEmail(auth.getName()).orElse(null);
        if (user == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        List<InterviewSession> sessions = "ROLE_RECRUITER".equals(user.getRole().name()) || "ROLE_ADMIN".equals(user.getRole().name())
                ? sessionRepository.findAll()
                : sessionRepository.findByCandidateId(user.getId());

        StringBuilder csv = new StringBuilder();
        csv.append("SessionId,CandidateId,JobTitle,TechStack,ExperienceYears,InterviewType,Status,OverallScore,TechnicalScore,CommunicationScore,Date\n");

        for (InterviewSession s : sessions) {
            csv.append(String.format("\"%s\",\"%s\",\"%s\",\"%s\",%d,\"%s\",\"%s\",%s,%s,%s,\"%s\"\n",
                    s.getId(),
                    s.getCandidateId(),
                    s.getJobTitle() != null ? s.getJobTitle().replace("\"", "\"\"") : "",
                    s.getTechStack() != null ? s.getTechStack().replace("\"", "\"\"") : "",
                    s.getExperienceYears(),
                    s.getInterviewType() != null ? s.getInterviewType() : "TECHNICAL",
                    s.getStatus(),
                    s.getOverallScore() != null ? s.getOverallScore() : "N/A",
                    s.getTechnicalScore() != null ? s.getTechnicalScore() : "N/A",
                    s.getCommunicationScore() != null ? s.getCommunicationScore() : "N/A",
                    s.getCompletedAt() != null ? s.getCompletedAt().toString() : (s.getCreatedAt() != null ? s.getCreatedAt().toString() : "")
            ));
        }

        byte[] output = csv.toString().getBytes(java.nio.charset.StandardCharsets.UTF_8);

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.parseMediaType("text/csv"));
        headers.setContentDispositionFormData("attachment", "interview_performance_report.csv");

        return new ResponseEntity<>(output, headers, HttpStatus.OK);
    }
}
