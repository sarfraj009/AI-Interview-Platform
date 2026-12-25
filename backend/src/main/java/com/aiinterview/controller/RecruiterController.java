package com.aiinterview.controller;

import com.aiinterview.model.JobListing;
import com.aiinterview.model.RecruiterInvitation;
import com.aiinterview.model.User;
import com.aiinterview.repository.UserRepository;
import com.aiinterview.service.RecruiterService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/recruiter")
public class RecruiterController {

    private final RecruiterService recruiterService;
    private final UserRepository userRepository;

    @Autowired
    public RecruiterController(RecruiterService recruiterService, UserRepository userRepository) {
        this.recruiterService = recruiterService;
        this.userRepository = userRepository;
    }

    private User getAuthenticatedRecruiter() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated()) return null;
        User user = userRepository.findByEmail(auth.getName()).orElse(null);
        if (user != null && ("ROLE_RECRUITER".equals(user.getRole().name()) || "ROLE_ADMIN".equals(user.getRole().name()))) {
            return user;
        }
        return null;
    }

    @GetMapping("/jobs")
    public ResponseEntity<?> getJobs() {
        User recruiter = getAuthenticatedRecruiter();
        if (recruiter == null) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", "Restricted to authorized recruiters");
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(error);
        }

        List<JobListing> jobs = recruiterService.getJobListingsByRecruiter(recruiter.getId());
        return ResponseEntity.ok(jobs);
    }

    @PostMapping("/jobs")
    public ResponseEntity<?> createJob(@RequestBody JobListing job) {
        User recruiter = getAuthenticatedRecruiter();
        if (recruiter == null) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", "Restricted to authorized recruiters");
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(error);
        }

        if (job.getTitle() == null || job.getTitle().trim().isEmpty()) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", "Job title is required");
            return ResponseEntity.badRequest().body(error);
        }

        JobListing created = recruiterService.createJobListing(recruiter, job);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PostMapping("/jobs/{jobId}/close")
    public ResponseEntity<?> closeJob(@PathVariable String jobId) {
        User recruiter = getAuthenticatedRecruiter();
        if (recruiter == null) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", "Restricted to authorized recruiters");
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(error);
        }

        try {
            JobListing closed = recruiterService.closeJobListing(jobId, recruiter.getId());
            return ResponseEntity.ok(closed);
        } catch (Exception e) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    @PostMapping("/invite")
    public ResponseEntity<?> inviteCandidate(@RequestBody Map<String, Object> request) {
        User recruiter = getAuthenticatedRecruiter();
        if (recruiter == null) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", "Restricted to authorized recruiters");
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(error);
        }

        String candidateEmail = (String) request.get("candidateEmail");
        String candidateName = (String) request.get("candidateName");
        String jobId = (String) request.get("jobId");
        String jobTitle = (String) request.get("jobTitle");
        String interviewType = (String) request.get("interviewType");
        String difficulty = (String) request.get("difficulty");
        int durationMinutes = 15;
        if (request.get("durationMinutes") != null) {
            try {
                durationMinutes = Integer.parseInt(request.get("durationMinutes").toString());
            } catch (Exception ignored) {}
        }

        if (candidateEmail == null || candidateEmail.trim().isEmpty()) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", "Candidate email is required");
            return ResponseEntity.badRequest().body(error);
        }

        RecruiterInvitation inv = recruiterService.inviteCandidate(
                recruiter,
                candidateEmail.trim(),
                candidateName != null ? candidateName.trim() : "Candidate",
                jobId,
                jobTitle != null ? jobTitle : "General Assessment",
                interviewType,
                difficulty,
                durationMinutes
        );

        return ResponseEntity.ok(inv);
    }

    @GetMapping("/invitations")
    public ResponseEntity<?> getInvitations() {
        User recruiter = getAuthenticatedRecruiter();
        if (recruiter == null) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", "Restricted to authorized recruiters");
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(error);
        }

        List<RecruiterInvitation> list = recruiterService.getInvitationsByRecruiter(recruiter.getId());
        return ResponseEntity.ok(list);
    }

    @PatchMapping("/invitations/{id}/status")
    public ResponseEntity<?> updateCandidateStatus(
            @PathVariable String id,
            @RequestBody Map<String, String> request) {

        User recruiter = getAuthenticatedRecruiter();
        if (recruiter == null) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", "Restricted to authorized recruiters");
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(error);
        }

        String status = request.get("status");
        String notes = request.get("notes");
        if (status == null || status.trim().isEmpty()) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", "Status is required (e.g. SHORTLISTED, REJECTED, OFFERED)");
            return ResponseEntity.badRequest().body(error);
        }

        try {
            RecruiterInvitation updated = recruiterService.updateCandidateStatus(id, recruiter.getId(), status, notes);
            return ResponseEntity.ok(updated);
        } catch (Exception e) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }
}
