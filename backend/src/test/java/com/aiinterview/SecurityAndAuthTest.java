package com.aiinterview;

import com.aiinterview.model.Role;
import com.aiinterview.model.User;
import com.aiinterview.security.JwtUtils;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.util.ReflectionTestUtils;

import java.util.Collections;

import static org.junit.jupiter.api.Assertions.*;

public class SecurityAndAuthTest {

    private JwtUtils jwtUtils;
    private PasswordEncoder passwordEncoder;

    @BeforeEach
    public void setup() {
        jwtUtils = new JwtUtils();
        // 256-bit test secret
        ReflectionTestUtils.setField(jwtUtils, "jwtSecret", "9a6e1c2e4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c");
        ReflectionTestUtils.setField(jwtUtils, "jwtExpirationMs", 86400000);

        passwordEncoder = new BCryptPasswordEncoder();
    }

    @Test
    public void testPasswordHashingSecurity() {
        String rawPassword = "SuperSecretPassword123!";
        String encoded = passwordEncoder.encode(rawPassword);

        assertNotEquals(rawPassword, encoded);
        assertTrue(passwordEncoder.matches(rawPassword, encoded));
        assertFalse(passwordEncoder.matches("WrongPassword", encoded));
    }

    @Test
    public void testJwtTokenLifecycle() {
        UserDetails userDetails = new org.springframework.security.core.userdetails.User(
                "candidate@example.com",
                "encodedPassword",
                Collections.emptyList()
        );

        String token = jwtUtils.generateToken(userDetails);
        assertNotNull(token);
        assertTrue(token.length() > 20);

        assertTrue(jwtUtils.validateToken(token));
        assertEquals("candidate@example.com", jwtUtils.getUsernameFromToken(token));
    }

    @Test
    public void testRoleDefinitions() {
        assertEquals("ROLE_CANDIDATE", Role.ROLE_CANDIDATE.name());
        assertEquals("ROLE_RECRUITER", Role.ROLE_RECRUITER.name());
        assertEquals("ROLE_ADMIN", Role.ROLE_ADMIN.name());
    }
}
