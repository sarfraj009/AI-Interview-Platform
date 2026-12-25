package com.aiinterview.controller;

import com.aiinterview.model.AuditLog;
import com.aiinterview.model.Role;
import com.aiinterview.model.User;
import com.aiinterview.repository.UserRepository;
import com.aiinterview.service.AdminService;
import com.aiinterview.service.AuditService;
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
@RequestMapping("/api/admin")
public class AdminController {

    private final AdminService adminService;
    private final AuditService auditService;
    private final UserRepository userRepository;

    @Autowired
    public AdminController(AdminService adminService, AuditService auditService, UserRepository userRepository) {
        this.adminService = adminService;
        this.auditService = auditService;
        this.userRepository = userRepository;
    }

    private boolean isAdministrator() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated()) return false;
        User user = userRepository.findByEmail(auth.getName()).orElse(null);
        return user != null && "ROLE_ADMIN".equals(user.getRole().name());
    }

    @GetMapping("/users")
    public ResponseEntity<?> getAllUsers() {
        if (!isAdministrator()) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", "Access Denied: Requires Administrator privileges");
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(error);
        }

        List<User> users = adminService.getAllUsers();
        return ResponseEntity.ok(users);
    }

    @PatchMapping("/users/{userId}/role")
    public ResponseEntity<?> updateUserRole(@PathVariable String userId, @RequestBody Map<String, String> request) {
        if (!isAdministrator()) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", "Access Denied: Requires Administrator privileges");
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(error);
        }

        String roleStr = request.get("role");
        if (roleStr == null) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", "Role is required");
            return ResponseEntity.badRequest().body(error);
        }

        try {
            Role role = Role.valueOf(roleStr.toUpperCase());
            User updated = adminService.updateUserRole(userId, role);
            return ResponseEntity.ok(updated);
        } catch (IllegalArgumentException e) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", "Invalid role value. Use ROLE_CANDIDATE, ROLE_RECRUITER, or ROLE_ADMIN.");
            return ResponseEntity.badRequest().body(error);
        }
    }

    @DeleteMapping("/users/{userId}")
    public ResponseEntity<?> deleteUser(@PathVariable String userId) {
        if (!isAdministrator()) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", "Access Denied: Requires Administrator privileges");
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(error);
        }

        adminService.deleteUser(userId);
        Map<String, Object> response = new HashMap<>();
        response.put("message", "User successfully removed");
        return ResponseEntity.ok(response);
    }

    @GetMapping("/stats")
    public ResponseEntity<?> getStats() {
        if (!isAdministrator()) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", "Access Denied: Requires Administrator privileges");
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(error);
        }

        return ResponseEntity.ok(adminService.getSystemStatistics());
    }

    @GetMapping("/audit-logs")
    public ResponseEntity<?> getAuditLogs() {
        if (!isAdministrator()) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", "Access Denied: Requires Administrator privileges");
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(error);
        }

        List<AuditLog> logs = auditService.getRecentLogs();
        return ResponseEntity.ok(logs);
    }
}
