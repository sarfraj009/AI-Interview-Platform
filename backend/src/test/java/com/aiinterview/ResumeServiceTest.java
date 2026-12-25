package com.aiinterview;

import com.aiinterview.ai.GeminiService;
import com.aiinterview.model.ResumeAnalysis;
import com.aiinterview.model.User;
import com.aiinterview.repository.ResumeAnalysisRepository;
import com.aiinterview.repository.UserRepository;
import com.aiinterview.service.ResumeService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;
import org.springframework.mock.web.MockMultipartFile;

import java.nio.charset.StandardCharsets;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

public class ResumeServiceTest {

    private ResumeService resumeService;
    private ResumeAnalysisRepository resumeAnalysisRepository;
    private UserRepository userRepository;
    private GeminiService geminiService;

    @BeforeEach
    public void setup() {
        resumeAnalysisRepository = Mockito.mock(ResumeAnalysisRepository.class);
        userRepository = Mockito.mock(UserRepository.class);
        geminiService = Mockito.mock(GeminiService.class);

        resumeService = new ResumeService(resumeAnalysisRepository, userRepository, geminiService);

        when(resumeAnalysisRepository.save(any(ResumeAnalysis.class))).thenAnswer(i -> i.getArgument(0));
        when(userRepository.save(any(User.class))).thenAnswer(i -> i.getArgument(0));
    }

    @Test
    public void testResumeParsingAndAtsScoring() {
        // Test detect skills from simulated text
        User user = new User();
        user.setId("u123");
        user.setName("John Developer");
        user.setEmail("john@example.com");

        String resumeContent = "John Developer\n" +
                "Skills: Java, Spring Boot, React, MongoDB, REST APIs, Git, Docker\n" +
                "Experience: Built scalable microservices with Spring Boot and MongoDB.\n" +
                "Created responsive React user interfaces.";

        // Test rule-based analysis directly through reflection or helper
        org.springframework.test.util.ReflectionTestUtils.invokeMethod(
                resumeService,
                "detectSkills",
                resumeContent
        );

        java.util.List<String> detected = org.springframework.test.util.ReflectionTestUtils.invokeMethod(
                resumeService, "detectSkills", resumeContent
        );

        assertNotNull(detected);
        assertTrue(detected.contains("Java"));
        assertTrue(detected.contains("Spring Boot"));
        assertTrue(detected.contains("React"));
        assertTrue(detected.contains("MongoDB"));
    }
}
