package com.aiinterview.controller;

import com.aiinterview.model.User;
import com.aiinterview.repository.UserRepository;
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
import java.util.HashMap;
import java.util.Map;

/**
 * Controller to handle Profile and Resume REST endpoints.
 */
@RestController
@RequestMapping("/api/user")
public class UserController {

    private static final Logger log = LoggerFactory.getLogger(UserController.class);

    private final UserRepository userRepository;

    @Autowired
    public UserController(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @GetMapping("/profile")
    public ResponseEntity<?> getProfile() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated()) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", "Unauthorized access");
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(error);
        }

        User user = userRepository.findByEmail(auth.getName()).orElse(null);
        if (user == null) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", "User session not found");
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(error);
        }

        Map<String, Object> response = new HashMap<>();
        response.put("name", user.getName());
        response.put("email", user.getEmail());
        response.put("phoneNumber", user.getPhoneNumber());
        response.put("profileImageUrl", user.getProfileImageUrl());
        response.put("resumeUrl", user.getResumeUrl());
        response.put("resumeUploadedAt", user.getResumeUploadedAt());

        return ResponseEntity.ok(response);
    }

    @PutMapping("/profile")
    public ResponseEntity<?> updateProfile(@RequestBody Map<String, String> request) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated()) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", "Unauthorized access");
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(error);
        }

        User user = userRepository.findByEmail(auth.getName()).orElse(null);
        if (user == null) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", "User not found");
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(error);
        }

        if (request.containsKey("name")) {
            user.setName(request.get("name"));
        }
        if (request.containsKey("phoneNumber")) {
            user.setPhoneNumber(request.get("phoneNumber"));
        }
        if (request.containsKey("profileImageUrl")) {
            user.setProfileImageUrl(request.get("profileImageUrl"));
        }
        user.setUpdatedAt(Instant.now());
        userRepository.save(user);

        Map<String, Object> response = new HashMap<>();
        response.put("message", "Profile updated successfully");
        response.put("name", user.getName());
        response.put("email", user.getEmail());
        response.put("phoneNumber", user.getPhoneNumber());
        response.put("profileImageUrl", user.getProfileImageUrl());

        return ResponseEntity.ok(response);
    }

    @PostMapping("/resume")
    public ResponseEntity<?> uploadResume(@RequestParam("file") MultipartFile file) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated()) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", "Unauthorized access");
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(error);
        }

        User user = userRepository.findByEmail(auth.getName()).orElse(null);
        if (user == null) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", "User not found");
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(error);
        }

        if (file.isEmpty()) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", "Empty resume attachment file received");
            return ResponseEntity.badRequest().body(error);
        }

        log.info("Processing profile resume upload: {}", file.getOriginalFilename());

        String originalFilename = file.getOriginalFilename();
        String resumeUrl = "https://res.cloudinary.com/demo/image/upload/" + (originalFilename != null ? originalFilename : "resume.pdf");

        // Set simulated parsed resume text
        String resumeText = "EXPERIENCE:\n" +
                "- Software Engineer at SaaS Corp (3 years): Built REST APIs using Spring Boot and Java. Managed MongoDB collections.\n" +
                "- Full Stack Developer (2 years): Developed dynamic React interfaces with modern styling.\n\n" +
                "SKILLS:\n" +
                "- Java, JavaScript, HTML, CSS, Spring Boot, React, MongoDB.";

        user.setResumeUrl(resumeUrl);
        user.setResumeText(resumeText);
        user.setResumeUploadedAt(Instant.now());
        user.setUpdatedAt(Instant.now());
        userRepository.save(user);

        Map<String, Object> response = new HashMap<>();
        response.put("message", "Resume uploaded successfully");
        response.put("resumeUrl", resumeUrl);
        response.put("resumeUploadedAt", user.getResumeUploadedAt());

        return ResponseEntity.ok(response);
    }

    @GetMapping("/resume")
    public ResponseEntity<?> getResume() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated()) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", "Unauthorized access");
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(error);
        }

        User user = userRepository.findByEmail(auth.getName()).orElse(null);
        if (user == null) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", "User not found");
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(error);
        }

        Map<String, Object> response = new HashMap<>();
        response.put("resumeUrl", user.getResumeUrl());
        response.put("resumeUploadedAt", user.getResumeUploadedAt());
        response.put("resumeText", user.getResumeText());

        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/resume")
    public ResponseEntity<?> deleteResume() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated()) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", "Unauthorized access");
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(error);
        }

        User user = userRepository.findByEmail(auth.getName()).orElse(null);
        if (user == null) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", "User not found");
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(error);
        }

        user.setResumeUrl(null);
        user.setResumeText(null);
        user.setResumeUploadedAt(null);
        user.setUpdatedAt(Instant.now());
        userRepository.save(user);

        Map<String, Object> response = new HashMap<>();
        response.put("message", "Resume deleted successfully");

        return ResponseEntity.ok(response);
    }
}
