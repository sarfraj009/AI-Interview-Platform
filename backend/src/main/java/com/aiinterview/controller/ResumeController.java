package com.aiinterview.controller;

import com.aiinterview.model.ResumeAnalysis;
import com.aiinterview.model.User;
import com.aiinterview.repository.UserRepository;
import com.aiinterview.service.ResumeService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/resumes")
public class ResumeController {

    private final ResumeService resumeService;
    private final UserRepository userRepository;

    @Autowired
    public ResumeController(ResumeService resumeService, UserRepository userRepository) {
        this.resumeService = resumeService;
        this.userRepository = userRepository;
    }

    @PostMapping("/analyze")
    public ResponseEntity<?> analyzeResume(
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "targetJobTitle", required = false, defaultValue = "Software Engineer") String targetJobTitle,
            @RequestParam(value = "targetJobDescription", required = false, defaultValue = "") String targetJobDescription) {

        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User candidate = userRepository.findByEmail(auth.getName()).orElse(null);
        if (candidate == null) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", "Unauthorized candidate profile");
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(error);
        }

        if (file.isEmpty()) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", "Please provide a valid PDF or DOCX file");
            return ResponseEntity.badRequest().body(error);
        }

        try {
            ResumeAnalysis analysis = resumeService.analyzeResume(candidate, file, targetJobTitle, targetJobDescription);
            return ResponseEntity.ok(analysis);
        } catch (IllegalArgumentException e) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        } catch (Exception e) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", "Failed to parse document: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(error);
        }
    }

    @GetMapping("")
    public ResponseEntity<?> getCandidateResumes() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User candidate = userRepository.findByEmail(auth.getName()).orElse(null);
        if (candidate == null) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", "Unauthorized access");
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(error);
        }

        List<ResumeAnalysis> list = resumeService.getCandidateAnalyses(candidate.getId());
        return ResponseEntity.ok(list);
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getResumeAnalysisById(@PathVariable String id) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User user = userRepository.findByEmail(auth.getName()).orElse(null);
        if (user == null) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", "Unauthorized access");
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(error);
        }

        ResumeAnalysis analysis = resumeService.getAnalysisById(id).orElse(null);
        if (analysis == null) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", "Resume analysis not found");
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(error);
        }

        if (!analysis.getCandidateId().equals(user.getId()) && !"ROLE_RECRUITER".equals(user.getRole().name()) && !"ROLE_ADMIN".equals(user.getRole().name())) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", "Access Denied: You do not own this resume analysis");
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(error);
        }

        return ResponseEntity.ok(analysis);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteResumeAnalysis(@PathVariable String id) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User user = userRepository.findByEmail(auth.getName()).orElse(null);
        if (user == null) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", "Unauthorized access");
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(error);
        }

        boolean deleted = resumeService.deleteAnalysis(id, user.getId());
        if (!deleted) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", "Could not delete: item not found or unauthorized");
            return ResponseEntity.badRequest().body(error);
        }

        Map<String, Object> response = new HashMap<>();
        response.put("message", "Resume analysis deleted successfully");
        return ResponseEntity.ok(response);
    }
}
