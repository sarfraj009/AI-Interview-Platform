package com.aiinterview.service;

import com.aiinterview.ai.GeminiService;
import com.aiinterview.model.InterviewSession;
import com.aiinterview.model.LearningRoadmap;
import com.aiinterview.model.User;
import com.aiinterview.repository.InterviewSessionRepository;
import com.aiinterview.repository.LearningRoadmapRepository;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.*;

@Service
public class RoadmapService {

    private static final Logger log = LoggerFactory.getLogger(RoadmapService.class);

    private final LearningRoadmapRepository roadmapRepository;
    private final InterviewSessionRepository sessionRepository;
    private final GeminiService geminiService;
    private final ObjectMapper objectMapper;

    @Autowired
    public RoadmapService(LearningRoadmapRepository roadmapRepository,
                          InterviewSessionRepository sessionRepository,
                          GeminiService geminiService) {
        this.roadmapRepository = roadmapRepository;
        this.sessionRepository = sessionRepository;
        this.geminiService = geminiService;
        this.objectMapper = new ObjectMapper();
    }

    public List<LearningRoadmap> getCandidateRoadmaps(String candidateId) {
        return roadmapRepository.findByCandidateIdOrderByCreatedAtDesc(candidateId);
    }

    public Optional<LearningRoadmap> getLatestRoadmap(String candidateId) {
        return roadmapRepository.findFirstByCandidateIdOrderByCreatedAtDesc(candidateId);
    }

    public Optional<LearningRoadmap> getRoadmapById(String id) {
        return roadmapRepository.findById(id);
    }

    public LearningRoadmap createOrGenerateRoadmap(User user, String targetRole, String targetDate, int hoursPerWeek) {
        // Collect weak topics from candidate's past interview sessions
        List<InterviewSession> pastSessions = sessionRepository.findByCandidateId(user.getId());
        Set<String> weakTopics = new LinkedHashSet<>();
        for (InterviewSession s : pastSessions) {
            if (s.getTopicsToStudy() != null) {
                weakTopics.addAll(s.getTopicsToStudy());
            }
            if (s.getMissingConcepts() != null) {
                weakTopics.addAll(s.getMissingConcepts());
            }
            if (s.getImprovements() != null) {
                weakTopics.addAll(s.getImprovements());
            }
        }

        String role = (targetRole != null && !targetRole.trim().isEmpty()) ? targetRole : (user.getTargetRole() != null ? user.getTargetRole() : "Full Stack Developer");

        LearningRoadmap roadmap = new LearningRoadmap();
        roadmap.setCandidateId(user.getId());
        roadmap.setCandidateEmail(user.getEmail());
        roadmap.setTargetJobRole(role);
        roadmap.setTargetInterviewDate(targetDate != null ? targetDate : "In 4 weeks");
        roadmap.setAvailableHoursPerWeek(hoursPerWeek > 0 ? hoursPerWeek : 15);
        roadmap.setFocusAreas(new ArrayList<>(weakTopics));

        // Try AI generation, fallback to curated standard technical curriculum
        boolean aiSuccess = false;
        if (geminiService != null) {
            try {
                String aiJson = geminiService.generateRoadmap(role, new ArrayList<>(weakTopics), hoursPerWeek);
                if (aiJson != null && !aiJson.trim().isEmpty()) {
                    JsonNode root = objectMapper.readTree(aiJson);
                    JsonNode tasksNode = root.path("tasks");
                    if (tasksNode.isArray() && tasksNode.size() > 0) {
                        List<LearningRoadmap.RoadmapTask> tasks = new ArrayList<>();
                        for (JsonNode tn : tasksNode) {
                            LearningRoadmap.RoadmapTask task = new LearningRoadmap.RoadmapTask(
                                    UUID.randomUUID().toString(),
                                    tn.path("weekNumber").asInt(1),
                                    tn.path("dayNumber").asInt(1),
                                    tn.path("title").asText("Preparation Module"),
                                    tn.path("description").asText("Review core concepts and solve practical interview exercises."),
                                    tn.path("category").asText("Core Technical"),
                                    tn.path("topic").asText(role),
                                    tn.path("resourceTitle").asText("Official Developer Guide"),
                                    tn.path("resourceUrl").asText("https://developer.mozilla.org/"),
                                    tn.path("practiceQuestion").asText("Explain the architectural patterns and edge case constraints.")
                            );
                            tasks.add(task);
                        }
                        roadmap.setTasks(tasks);
                        roadmap.setTotalTasks(tasks.size());
                        roadmap.setCompletedTasks(0);
                        roadmap.setProgressPercent(0);
                        aiSuccess = true;
                    }
                }
            } catch (Exception e) {
                log.warn("Gemini roadmap generation failed: {}. Falling back to standard template.", e.getMessage());
            }
        }

        if (!aiSuccess) {
            List<LearningRoadmap.RoadmapTask> defaultTasks = buildDefaultCurriculum(role, new ArrayList<>(weakTopics));
            roadmap.setTasks(defaultTasks);
            roadmap.setTotalTasks(defaultTasks.size());
            roadmap.setCompletedTasks(0);
            roadmap.setProgressPercent(0);
        }

        return roadmapRepository.save(roadmap);
    }

    public LearningRoadmap toggleTaskCompletion(String roadmapId, String taskId, String candidateId) {
        LearningRoadmap roadmap = roadmapRepository.findById(roadmapId)
                .orElseThrow(() -> new IllegalArgumentException("Roadmap not found"));

        if (!roadmap.getCandidateId().equals(candidateId)) {
            throw new SecurityException("Unauthorized: You do not own this roadmap");
        }

        boolean found = false;
        int completedCount = 0;
        for (LearningRoadmap.RoadmapTask t : roadmap.getTasks()) {
            if (t.getId().equals(taskId)) {
                t.setCompleted(!t.isCompleted());
                t.setCompletedAt(t.isCompleted() ? Instant.now() : null);
                found = true;
            }
            if (t.isCompleted()) {
                completedCount++;
            }
        }

        if (!found) {
            throw new IllegalArgumentException("Task ID not found in roadmap");
        }

        roadmap.setCompletedTasks(completedCount);
        int total = roadmap.getTotalTasks() > 0 ? roadmap.getTotalTasks() : roadmap.getTasks().size();
        roadmap.setProgressPercent((int) (((double) completedCount / total) * 100));
        roadmap.setUpdatedAt(Instant.now());

        return roadmapRepository.save(roadmap);
    }

    private List<LearningRoadmap.RoadmapTask> buildDefaultCurriculum(String role, List<String> weakTopics) {
        List<LearningRoadmap.RoadmapTask> tasks = new ArrayList<>();

        // Week 1: Foundations & Architecture
        tasks.add(new LearningRoadmap.RoadmapTask(
                UUID.randomUUID().toString(), 1, 1,
                "Core Language Fundamentals & Memory Management",
                "Deep dive into runtime memory models, execution contexts, garbage collection, and event loop lifecycles for " + role + ".",
                "Core Technical", role, "MDN & Official Runtime Docs", "https://developer.mozilla.org/en-US/docs/Web/JavaScript",
                "Explain the difference between synchronous execution stacks and asynchronous microtask queues."
        ));
        tasks.add(new LearningRoadmap.RoadmapTask(
                UUID.randomUUID().toString(), 1, 3,
                "Array & String Algorithmic Mastery",
                "Solve classic sliding window, two-pointer, and frequency map problems in the Coding Assessment Lab.",
                "Coding Practice", "Arrays & Strings", "LeetCode Curated 75", "https://leetcode.com/problemset/",
                "Implement a function to find the maximum sum of contiguous subarray in O(n) time."
        ));
        tasks.add(new LearningRoadmap.RoadmapTask(
                UUID.randomUUID().toString(), 1, 5,
                "Database Indexing & Query Optimizations",
                "Study B-Tree and Hash index internals in MongoDB and relational databases. Analyze query execution plans.",
                "Core Technical", "Databases", "MongoDB University Indexing Guide", "https://www.mongodb.com/docs/manual/indexes/",
                "What is a composite index and why does field ordering matter for range queries?"
        ));

        // Week 2: Component Design & State Engineering
        tasks.add(new LearningRoadmap.RoadmapTask(
                UUID.randomUUID().toString(), 2, 1,
                "State Management & Component Architecture",
                "Master unidirectional data flow, context selectors, server-state caching, and render reconciliation.",
                "Core Technical", "Frontend / Backend Design", "React Documentation", "https://react.dev/",
                "How do you prevent unnecessary re-renders in deeply nested interactive dashboard trees?"
        ));
        tasks.add(new LearningRoadmap.RoadmapTask(
                UUID.randomUUID().toString(), 2, 3,
                "Dynamic Programming & Linked Lists Lab",
                "Practice memoization, bottom-up tabulation, and pointer manipulation on classic dynamic programming patterns.",
                "Coding Practice", "Dynamic Programming", "NeetCode DSA Roadmap", "https://neetcode.io/roadmap",
                "Solve the Coin Change problem using an array of denominations."
        ));
        tasks.add(new LearningRoadmap.RoadmapTask(
                UUID.randomUUID().toString(), 2, 5,
                "API Security, JWT & Authentication Pipelines",
                "Understand stateless JWT verification, token refresh rotation, CSRF/CORS defenses, and role-based access control.",
                "System Design", "Security", "OWASP API Security Top 10", "https://owasp.org/www-project-api-security/",
                "How does asymmetric RSA signing differ from symmetric HMAC signing in distributed JWT validation?"
        ));

        // Week 3: Scalability & Distributed Systems
        tasks.add(new LearningRoadmap.RoadmapTask(
                UUID.randomUUID().toString(), 3, 1,
                "High-Availability System Design Fundamentals",
                "Design scalable distributed architectures: load balancers, caching layers (Redis), database sharding, and message queues.",
                "System Design", "System Design", "System Design Primer", "https://github.com/donnemartin/system-design-primer",
                "Design a high-throughput URL shortening service handling 10,000 requests per second."
        ));
        tasks.add(new LearningRoadmap.RoadmapTask(
                UUID.randomUUID().toString(), 3, 3,
                "Concurrency, Deadlocks & Thread Safety",
                "Study optimistic vs pessimistic concurrency locks, ACID isolation levels, and race condition prevention.",
                "Core Technical", "Concurrency", "High Performance Systems Architecture", "https://martinfowler.com/articles/patterns-of-distributed-systems/",
                "Explain the difference between Read Committed and Serializable isolation levels."
        ));
        tasks.add(new LearningRoadmap.RoadmapTask(
                UUID.randomUUID().toString(), 3, 5,
                "Tree & Graph Algorithms Practice",
                "Implement BFS, DFS, and topological sort algorithms. Practice tree traversals on Monaco Editor.",
                "Coding Practice", "Trees & Graphs", "Visualgo Algorithm Visualizer", "https://visualgo.net/",
                "Find the lowest common ancestor of two given nodes in a binary tree."
        ));

        // Week 4: Full-Stack Integration & Behavioral Mock Interviews
        tasks.add(new LearningRoadmap.RoadmapTask(
                UUID.randomUUID().toString(), 4, 1,
                "Target Weaknesses Revision (" + (weakTopics.isEmpty() ? role : String.join(", ", weakTopics.subList(0, Math.min(2, weakTopics.size())))) + ")",
                "Revisit past interview critique cards, inspect missing concepts, and practice model answers aloud.",
                "Mock Revision", "Interview Weaknesses", "AI Interview Platform Analytics", "http://localhost:5173/",
                "Deliver a STAR-format explanation of how you resolved a high-severity production outage."
        ));
        tasks.add(new LearningRoadmap.RoadmapTask(
                UUID.randomUUID().toString(), 4, 3,
                "Behavioral & Leadership STAR Interview Simulation",
                "Take a full Voice-Based HR & Behavioral Mock Interview to hone speech pacing, confidence, and answer relevance.",
                "HR / Behavioral", "Behavioral", "Harvard Business Review STAR Framework", "https://hbr.org/",
                "Tell me about a time you had a technical disagreement with a teammate and how you resolved it."
        ));
        tasks.add(new LearningRoadmap.RoadmapTask(
                UUID.randomUUID().toString(), 4, 5,
                "Final Full Mock Technical Interview Reassessment",
                "Complete a comprehensive Adaptive Technical Mock Interview on the platform to benchmark readiness.",
                "Mock Revision", "Final Assessment", "AI Mock Interview Lab", "http://localhost:5173/",
                "Complete 8 questions with an target overall score of 85+ before your real interview date."
        ));

        return tasks;
    }
}
