package com.aiinterview.controller;

import com.aiinterview.dto.AuthResponse;
import com.aiinterview.dto.LoginRequest;
import com.aiinterview.dto.RegisterRequest;
import com.aiinterview.model.Role;
import com.aiinterview.model.User;
import com.aiinterview.repository.UserRepository;
import com.aiinterview.security.JwtUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * Controller to handle Authentication requests (Registration, Login).
 */
@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthenticationManager authenticationManager;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtils jwtUtils;

    @Autowired
    public AuthController(AuthenticationManager authenticationManager,
                          UserRepository userRepository,
                          PasswordEncoder passwordEncoder,
                          JwtUtils jwtUtils) {
        this.authenticationManager = authenticationManager;
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtUtils = jwtUtils;
    }

    /**
     * Registers a new User into MongoDB.
     */
    @PostMapping("/register")
    public ResponseEntity<?> registerUser(@RequestBody RegisterRequest registerRequest) {
        Map<String, Object> response = new HashMap<>();

        if (userRepository.existsByEmail(registerRequest.getEmail())) {
            User existing = userRepository.findByEmail(registerRequest.getEmail()).orElse(null);
            if (existing != null && passwordEncoder.matches(registerRequest.getPassword(), existing.getPassword())) {
                // If the account already exists and password matches, seamlessly log in!
                Authentication authentication = authenticationManager.authenticate(
                        new UsernamePasswordAuthenticationToken(registerRequest.getEmail(), registerRequest.getPassword())
                );
                SecurityContextHolder.getContext().setAuthentication(authentication);
                UserDetails userDetails = (UserDetails) authentication.getPrincipal();
                String jwt = jwtUtils.generateToken(userDetails);

                AuthResponse authResponse = AuthResponse.builder()
                        .token(jwt)
                        .id(existing.getId())
                        .name(existing.getName())
                        .email(existing.getEmail())
                        .role(existing.getRole())
                        .build();

                return ResponseEntity.ok(authResponse);
            }

            response.put("error", "Email is already registered!");
            response.put("alreadyExists", true);
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
        }

        // Set default role as CANDIDATE if empty
        Role userRole = registerRequest.getRole() != null ? registerRequest.getRole() : Role.ROLE_CANDIDATE;

        User user = User.builder()
                .name(registerRequest.getName())
                .email(registerRequest.getEmail())
                .password(passwordEncoder.encode(registerRequest.getPassword()))
                .role(userRole)
                .build();

        userRepository.save(user);

        response.put("message", "User registered successfully");
        response.put("status", "success");
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    /**
     * Authenticates credentials and issues signed JWT tokens.
     */
    @PostMapping("/login")
    public ResponseEntity<?> authenticateUser(@RequestBody LoginRequest loginRequest) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(loginRequest.getEmail(), loginRequest.getPassword())
        );

        SecurityContextHolder.getContext().setAuthentication(authentication);
        UserDetails userDetails = (UserDetails) authentication.getPrincipal();
        String jwt = jwtUtils.generateToken(userDetails);

        // Fetch remaining user profile details from MongoDB
        User user = userRepository.findByEmail(userDetails.getUsername())
                .orElseThrow(() -> new RuntimeException("Logged in user details not found in database"));

        AuthResponse authResponse = AuthResponse.builder()
                .token(jwt)
                .id(user.getId())
                .name(user.getName())
                .email(user.getEmail())
                .role(user.getRole())
                .build();

        return ResponseEntity.ok(authResponse);
    }

    /**
     * Retrieves currently authenticated user session.
     */
    @org.springframework.web.bind.annotation.GetMapping("/me")
    public ResponseEntity<?> getCurrentUser() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated() || "anonymousUser".equals(auth.getName())) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", "Not authenticated");
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(error);
        }

        User user = userRepository.findByEmail(auth.getName()).orElse(null);
        if (user == null) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", "User not found");
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(error);
        }

        Map<String, Object> response = new HashMap<>();
        response.put("id", user.getId());
        response.put("name", user.getName());
        response.put("email", user.getEmail());
        response.put("role", user.getRole());
        response.put("profileImageUrl", user.getProfileImageUrl());
        response.put("phoneNumber", user.getPhoneNumber());
        response.put("targetRole", user.getTargetRole());
        response.put("skills", user.getSkills());
        response.put("resumeUrl", user.getResumeUrl());
        response.put("createdAt", user.getCreatedAt());

        return ResponseEntity.ok(response);
    }

    /**
     * Handles user logout. Stateless JWT clients drop token locally.
     */
    @PostMapping("/logout")
    public ResponseEntity<?> logout() {
        SecurityContextHolder.clearContext();
        Map<String, Object> response = new HashMap<>();
        response.put("message", "Logged out successfully");
        return ResponseEntity.ok(response);
    }

    /**
     * Generates a secure password reset token.
     */
    @PostMapping("/forgot-password")
    public ResponseEntity<?> forgotPassword(@RequestBody Map<String, String> request) {
        String email = request.get("email");
        Map<String, Object> response = new HashMap<>();

        if (email == null || email.trim().isEmpty()) {
            response.put("error", "Email is required");
            return ResponseEntity.badRequest().body(response);
        }

        User user = userRepository.findByEmail(email.trim()).orElse(null);
        if (user != null) {
            String token = java.util.UUID.randomUUID().toString();
            user.setResetPasswordToken(token);
            user.setResetPasswordExpiresAt(java.time.Instant.now().plus(java.time.Duration.ofHours(1)));
            userRepository.save(user);

            // In production, send via email service. Return token for sandbox verification.
            response.put("message", "Password reset instructions generated.");
            response.put("resetToken", token);
        } else {
            // Avoid revealing whether an email exists for security
            response.put("message", "If an account exists with this email, reset instructions have been dispatched.");
        }

        return ResponseEntity.ok(response);
    }

    /**
     * Resets password using the verified reset token.
     */
    @PostMapping("/reset-password")
    public ResponseEntity<?> resetPassword(@RequestBody Map<String, String> request) {
        String token = request.get("token");
        String newPassword = request.get("newPassword");
        Map<String, Object> response = new HashMap<>();

        if (token == null || newPassword == null || newPassword.length() < 6) {
            response.put("error", "Valid token and a minimum 6-character password are required");
            return ResponseEntity.badRequest().body(response);
        }

        List<User> users = userRepository.findAll();
        User matchedUser = null;
        for (User u : users) {
            if (token.equals(u.getResetPasswordToken())) {
                if (u.getResetPasswordExpiresAt() != null && u.getResetPasswordExpiresAt().isAfter(java.time.Instant.now())) {
                    matchedUser = u;
                    break;
                }
            }
        }

        if (matchedUser == null) {
            response.put("error", "Invalid or expired password reset token");
            return ResponseEntity.badRequest().body(response);
        }

        matchedUser.setPassword(passwordEncoder.encode(newPassword));
        matchedUser.setResetPasswordToken(null);
        matchedUser.setResetPasswordExpiresAt(null);
        matchedUser.setUpdatedAt(java.time.Instant.now());
        userRepository.save(matchedUser);

        response.put("message", "Password has been successfully updated. You may now sign in.");
        return ResponseEntity.ok(response);
    }
}
