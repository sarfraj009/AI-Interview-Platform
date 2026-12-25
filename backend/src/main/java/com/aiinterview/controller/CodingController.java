package com.aiinterview.controller;

import com.aiinterview.model.CodingProblem;
import com.aiinterview.model.CodingSubmission;
import com.aiinterview.model.User;
import com.aiinterview.repository.UserRepository;
import com.aiinterview.service.CodingService;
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
@RequestMapping("/api/coding")
public class CodingController {

    private final CodingService codingService;
    private final UserRepository userRepository;

    @Autowired
    public CodingController(CodingService codingService, UserRepository userRepository) {
        this.codingService = codingService;
        this.userRepository = userRepository;
    }

    @GetMapping("/problems")
    public ResponseEntity<?> getProblems(
            @RequestParam(value = "category", required = false, defaultValue = "ALL") String category,
            @RequestParam(value = "difficulty", required = false, defaultValue = "ALL") String difficulty,
            @RequestParam(value = "search", required = false) String search) {

        List<CodingProblem> problems = codingService.getAllProblems(category, difficulty, search);
        return ResponseEntity.ok(problems);
    }

    @GetMapping("/problems/{id}")
    public ResponseEntity<?> getProblemById(@PathVariable String id) {
        return codingService.getProblemById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/submissions")
    public ResponseEntity<?> submitSolution(@RequestBody Map<String, String> request) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User candidate = userRepository.findByEmail(auth.getName()).orElse(null);
        if (candidate == null) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", "Unauthorized access");
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(error);
        }

        String problemId = request.get("problemId");
        String language = request.get("language");
        String code = request.get("code");

        if (problemId == null || language == null || code == null) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", "problemId, language, and code are required");
            return ResponseEntity.badRequest().body(error);
        }

        try {
            CodingSubmission submission = codingService.executeAndSubmit(candidate, problemId, language, code);
            return ResponseEntity.ok(submission);
        } catch (IllegalArgumentException e) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        } catch (Exception e) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", "Sandbox execution failed: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(error);
        }
    }

    @GetMapping("/submissions")
    public ResponseEntity<?> getSubmissionsHistory(@RequestParam(value = "problemId", required = false) String problemId) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User candidate = userRepository.findByEmail(auth.getName()).orElse(null);
        if (candidate == null) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", "Unauthorized access");
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(error);
        }

        if (problemId != null && !problemId.isEmpty()) {
            return ResponseEntity.ok(codingService.getSubmissionsByCandidateAndProblem(candidate.getId(), problemId));
        }

        return ResponseEntity.ok(codingService.getSubmissionsByCandidate(candidate.getId()));
    }
}
