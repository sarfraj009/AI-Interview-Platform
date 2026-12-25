package com.aiinterview;

import com.aiinterview.model.InterviewQuestion;
import com.aiinterview.model.InterviewSession;
import com.aiinterview.repository.InterviewSessionRepository;
import com.aiinterview.service.EvaluationService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.web.reactive.function.client.WebClient;

import java.util.ArrayList;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

public class EvaluationServiceTest {

    private EvaluationService evaluationService;
    private InterviewSessionRepository sessionRepository;
    private WebClient webClient;

    @BeforeEach
    public void setup() {
        sessionRepository = Mockito.mock(InterviewSessionRepository.class);
        webClient = Mockito.mock(WebClient.class);
        evaluationService = new EvaluationService(webClient, sessionRepository);
        ReflectionTestUtils.setField(evaluationService, "apiKey", "");
        ReflectionTestUtils.setField(evaluationService, "model", "gemini-flash-latest");

        when(sessionRepository.save(any(InterviewSession.class))).thenAnswer(i -> i.getArgument(0));
    }

    @Test
    public void testMockEvaluationGeneratesMetrics() {
        InterviewSession session = new InterviewSession();
        session.setId("test-sess-1");
        session.setJobTitle("Java Developer");
        session.setTechStack("Java 17, Spring Boot, MongoDB");
        session.setExperienceYears(3);
        session.setQuestions(new ArrayList<>());

        InterviewQuestion q1 = new InterviewQuestion("Explain Spring Bean lifecycle.");
        q1.setCandidateAnswer("Spring beans are instantiated, dependencies injected, post-construct callbacks executed, and destroyed during shutdown.");
        session.getQuestions().add(q1);

        InterviewQuestion q2 = new InterviewQuestion("How do you configure MongoDB indexes?");
        q2.setCandidateAnswer("I don't know, skip this question.");
        session.getQuestions().add(q2);

        evaluationService.evaluateSession(session);

        assertNotNull(session.getOverallScore());
        assertTrue(session.getOverallScore() >= 0 && session.getOverallScore() <= 100);
        assertNotNull(session.getTechnicalScore());
        assertNotNull(session.getStrengths());
        assertFalse(session.getStrengths().isEmpty());
        assertNotNull(session.getWeaknesses());

        // Question 1 should receive passing grade
        assertTrue(q1.getScore() >= 6, "High quality answer should receive good marks");

        // Question 2 was skipped / 'don't know' - should be heavily penalized (score <= 2)
        assertEquals(2, q2.getScore(), "Low quality or skipped answer must be penalized");
    }
}
