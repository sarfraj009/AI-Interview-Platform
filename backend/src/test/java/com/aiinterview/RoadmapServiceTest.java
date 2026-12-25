package com.aiinterview;

import com.aiinterview.ai.GeminiService;
import com.aiinterview.model.LearningRoadmap;
import com.aiinterview.model.User;
import com.aiinterview.repository.InterviewSessionRepository;
import com.aiinterview.repository.LearningRoadmapRepository;
import com.aiinterview.service.RoadmapService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;

import java.util.ArrayList;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

public class RoadmapServiceTest {

    private RoadmapService roadmapService;
    private LearningRoadmapRepository roadmapRepository;
    private InterviewSessionRepository sessionRepository;
    private GeminiService geminiService;

    @BeforeEach
    public void setup() {
        roadmapRepository = Mockito.mock(LearningRoadmapRepository.class);
        sessionRepository = Mockito.mock(InterviewSessionRepository.class);
        geminiService = Mockito.mock(GeminiService.class);
        roadmapService = new RoadmapService(roadmapRepository, sessionRepository, geminiService);

        when(sessionRepository.findByCandidateId(any())).thenReturn(new ArrayList<>());
        when(roadmapRepository.save(any(LearningRoadmap.class))).thenAnswer(i -> i.getArgument(0));
    }

    @Test
    public void testRoadmapGenerationAndTaskToggle() {
        User user = new User();
        user.setId("u-roadmap-1");
        user.setEmail("candidate@gmail.com");

        LearningRoadmap roadmap = roadmapService.createOrGenerateRoadmap(user, "Java Developer", "In 4 weeks", 15);

        assertNotNull(roadmap);
        assertNotNull(roadmap.getTasks());
        assertFalse(roadmap.getTasks().isEmpty());
        assertEquals(0, roadmap.getCompletedTasks());
        assertEquals(0, roadmap.getProgressPercent());

        roadmap.setId("r-101");
        String firstTaskId = roadmap.getTasks().get(0).getId();

        when(roadmapRepository.findById("r-101")).thenReturn(Optional.of(roadmap));

        // Toggle task completion
        LearningRoadmap updated = roadmapService.toggleTaskCompletion("r-101", firstTaskId, "u-roadmap-1");

        assertEquals(1, updated.getCompletedTasks());
        assertTrue(updated.getProgressPercent() > 0);
        assertTrue(updated.getTasks().get(0).isCompleted());

        // Toggle back to incomplete
        LearningRoadmap toggledBack = roadmapService.toggleTaskCompletion("r-101", firstTaskId, "u-roadmap-1");
        assertEquals(0, toggledBack.getCompletedTasks());
        assertEquals(0, toggledBack.getProgressPercent());
        assertFalse(toggledBack.getTasks().get(0).isCompleted());
    }
}
