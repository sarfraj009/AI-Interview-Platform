package com.aiinterview.controller;

import com.aiinterview.model.LearningRoadmap;
import com.aiinterview.model.User;
import com.aiinterview.repository.UserRepository;
import com.aiinterview.service.RoadmapService;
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
@RequestMapping("/api/roadmaps")
public class RoadmapController {

    private final RoadmapService roadmapService;
    private final UserRepository userRepository;

    @Autowired
    public RoadmapController(RoadmapService roadmapService, UserRepository userRepository) {
        this.roadmapService = roadmapService;
        this.userRepository = userRepository;
    }

    @PostMapping("")
    public ResponseEntity<?> createRoadmap(@RequestBody(required = false) Map<String, Object> request) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User candidate = userRepository.findByEmail(auth.getName()).orElse(null);
        if (candidate == null) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", "Unauthorized access");
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(error);
        }

        String targetRole = request != null && request.get("targetRole") != null ? request.get("targetRole").toString() : null;
        String targetDate = request != null && request.get("targetDate") != null ? request.get("targetDate").toString() : null;
        int hoursPerWeek = 15;
        if (request != null && request.get("availableHoursPerWeek") != null) {
            try {
                hoursPerWeek = Integer.parseInt(request.get("availableHoursPerWeek").toString());
            } catch (Exception ignored) {}
        }

        LearningRoadmap roadmap = roadmapService.createOrGenerateRoadmap(candidate, targetRole, targetDate, hoursPerWeek);
        return ResponseEntity.ok(roadmap);
    }

    @GetMapping("")
    public ResponseEntity<?> getRoadmaps() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User candidate = userRepository.findByEmail(auth.getName()).orElse(null);
        if (candidate == null) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", "Unauthorized access");
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(error);
        }

        List<LearningRoadmap> roadmaps = roadmapService.getCandidateRoadmaps(candidate.getId());
        return ResponseEntity.ok(roadmaps);
    }

    @GetMapping("/latest")
    public ResponseEntity<?> getLatestRoadmap() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User candidate = userRepository.findByEmail(auth.getName()).orElse(null);
        if (candidate == null) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", "Unauthorized access");
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(error);
        }

        return roadmapService.getLatestRoadmap(candidate.getId())
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.noContent().build());
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getRoadmapById(@PathVariable String id) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User candidate = userRepository.findByEmail(auth.getName()).orElse(null);
        if (candidate == null) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", "Unauthorized access");
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(error);
        }

        LearningRoadmap roadmap = roadmapService.getRoadmapById(id).orElse(null);
        if (roadmap == null) {
            return ResponseEntity.notFound().build();
        }

        if (!roadmap.getCandidateId().equals(candidate.getId()) && !"ROLE_RECRUITER".equals(candidate.getRole().name()) && !"ROLE_ADMIN".equals(candidate.getRole().name())) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", "Access Denied");
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(error);
        }

        return ResponseEntity.ok(roadmap);
    }

    @PatchMapping("/{id}/tasks/{taskId}")
    public ResponseEntity<?> toggleTask(@PathVariable String id, @PathVariable String taskId) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User candidate = userRepository.findByEmail(auth.getName()).orElse(null);
        if (candidate == null) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", "Unauthorized access");
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(error);
        }

        try {
            LearningRoadmap updated = roadmapService.toggleTaskCompletion(id, taskId, candidate.getId());
            return ResponseEntity.ok(updated);
        } catch (IllegalArgumentException e) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        } catch (SecurityException e) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(error);
        }
    }
}
