package com.aiinterview.controller;

import com.aiinterview.model.InterviewSession;
import com.aiinterview.model.QuestProgress;
import com.aiinterview.model.User;
import com.aiinterview.repository.InterviewSessionRepository;
import com.aiinterview.repository.QuestProgressRepository;
import com.aiinterview.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.time.Duration;
import java.time.Instant;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/quest")
public class QuestController {

    private final QuestProgressRepository questRepository;
    private final InterviewSessionRepository sessionRepository;
    private final UserRepository userRepository;

    @Autowired
    public QuestController(QuestProgressRepository questRepository,
                           InterviewSessionRepository sessionRepository,
                           UserRepository userRepository) {
        this.questRepository = questRepository;
        this.sessionRepository = sessionRepository;
        this.userRepository = userRepository;
    }

    /**
     * Retrieves or initializes the candidate's current Quest progression, stats, and achievements.
     */
    @GetMapping("/progress")
    public ResponseEntity<?> getQuestProgress() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User candidate = userRepository.findByEmail(auth.getName()).orElse(null);
        if (candidate == null) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", "Unauthorized candidate access");
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(error);
        }

        QuestProgress progress = questRepository.findByCandidateId(candidate.getId())
                .orElseGet(() -> {
                    QuestProgress newProg = new QuestProgress(candidate.getId());
                    return questRepository.save(newProg);
                });

        // Synchronize with real interview session records
        List<InterviewSession> sessions = sessionRepository.findByCandidateId(candidate.getId());
        List<InterviewSession> completedSessions = sessions.stream()
                .filter(s -> "COMPLETED".equals(s.getStatus()))
                .collect(Collectors.toList());

        int totalQuestionsSolved = completedSessions.stream()
                .mapToInt(s -> s.getQuestions() != null ? s.getQuestions().size() : 0)
                .sum();

        // Calculate dynamic streak based on recent activity
        int streak = 1;
        if (!completedSessions.isEmpty()) {
            InterviewSession latest = completedSessions.get(completedSessions.size() - 1);
            Instant sessionTime = latest.getCompletedAt() != null ? latest.getCompletedAt() : latest.getCreatedAt();
            if (sessionTime != null) {
                long daysAgo = Duration.between(sessionTime, Instant.now()).toDays();
                if (daysAgo <= 1) {
                    streak = Math.max(1, (int) (completedSessions.size() % 7) + 1);
                }
            }
        }

        // Initialize starter achievements if empty
        if (progress.getAchievements().isEmpty()) {
            List<Map<String, Object>> starterAchievements = new ArrayList<>();
            starterAchievements.add(createAchievement("quest_init", "Quest Novice", "Embarked on the AI Interview Quest journey", "award", true));
            if (!completedSessions.isEmpty()) {
                starterAchievements.add(createAchievement("first_session", "Interview Tested", "Completed your first simulated AI interview", "zap", true));
            } else {
                starterAchievements.add(createAchievement("first_session", "Interview Tested", "Complete your first simulated AI interview", "zap", false));
            }
            starterAchievements.add(createAchievement("dsa_master", "Algorithmic Pioneer", "Master 3 Data Structure topics", "code", progress.getCompletedTopics().size() >= 3));
            starterAchievements.add(createAchievement("grandmaster", "Grandmaster Quest", "Unlock all 5 journey levels", "trophy", progress.getUnlockedLevels().contains(5)));
            progress.setAchievements(starterAchievements);
        }

        // Calculate points based on completed topics, challenges, and baseline
        int calculatedPoints = 150 + (progress.getCompletedTopics().size() * 50) + (progress.getCompletedChallenges().size() * 100) + (completedSessions.size() * 75);
        progress.setTotalPoints(calculatedPoints);
        progress.setQuestionsSolved(totalQuestionsSolved);
        progress.setStreakDays(streak);
        progress.setLastActiveDate(Instant.now());

        // Update unlock logic based on completed topics
        Set<Integer> unlocked = new HashSet<>(progress.getUnlockedLevels());
        unlocked.add(1); // Level 1 is always unlocked
        if (countCompletedInLevel(progress.getCompletedTopics(), 1) >= 2) {
            unlocked.add(2);
        }
        if (countCompletedInLevel(progress.getCompletedTopics(), 2) >= 3) {
            unlocked.add(3);
        }
        if (countCompletedInLevel(progress.getCompletedTopics(), 3) >= 2) {
            unlocked.add(4);
        }
        if (countCompletedInLevel(progress.getCompletedTopics(), 4) >= 2) {
            unlocked.add(5);
        }
        progress.setUnlockedLevels(unlocked);

        int highestLevel = unlocked.stream().max(Integer::compareTo).orElse(1);
        progress.setCurrentLevel(highestLevel);

        progress = questRepository.save(progress);

        // Next level requirement message
        String nextReq = "Complete at least 2 Level 1 topics to unlock Level 2";
        if (highestLevel == 2) {
            nextReq = "Complete at least 3 Data Structures topics to unlock Level 3";
        } else if (highestLevel == 3) {
            nextReq = "Complete at least 2 Web Development topics to unlock Level 4";
        } else if (highestLevel == 4) {
            nextReq = "Complete at least 2 Algorithm challenges to unlock Level 5";
        } else if (highestLevel >= 5) {
            nextReq = "Master all Level 5 challenges to earn the Grandmaster Quest Badge!";
        }

        Map<String, Object> response = new HashMap<>();
        response.put("progress", progress);
        response.put("currentLevel", progress.getCurrentLevel());
        response.put("unlockedLevels", progress.getUnlockedLevels());
        response.put("completedTopics", progress.getCompletedTopics());
        response.put("completedChallenges", progress.getCompletedChallenges());
        response.put("totalPoints", progress.getTotalPoints());
        response.put("streakDays", progress.getStreakDays());
        response.put("questionsSolved", progress.getQuestionsSolved());
        response.put("completedInterviewsCount", completedSessions.size());
        response.put("achievements", progress.getAchievements());
        response.put("nextLevelRequirement", nextReq);

        return ResponseEntity.ok(response);
    }

    /**
     * Marks a topic as completed and securely awards quest points.
     */
    @PostMapping("/complete-topic")
    public ResponseEntity<?> completeTopic(@RequestBody Map<String, Object> request) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User candidate = userRepository.findByEmail(auth.getName()).orElse(null);
        if (candidate == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        String topicId = (String) request.get("topicId");
        if (topicId == null || topicId.trim().isEmpty()) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", "topicId is required");
            return ResponseEntity.badRequest().body(error);
        }

        QuestProgress progress = questRepository.findByCandidateId(candidate.getId())
                .orElseGet(() -> new QuestProgress(candidate.getId()));

        boolean newlyCompleted = progress.getCompletedTopics().add(topicId);
        if (newlyCompleted) {
            progress.setTotalPoints(progress.getTotalPoints() + 50);
            progress.setQuestionsSolved(progress.getQuestionsSolved() + 5);
        }

        // Check if unlocks next level
        Set<Integer> unlocked = new HashSet<>(progress.getUnlockedLevels());
        if (countCompletedInLevel(progress.getCompletedTopics(), 1) >= 2) unlocked.add(2);
        if (countCompletedInLevel(progress.getCompletedTopics(), 2) >= 3) unlocked.add(3);
        if (countCompletedInLevel(progress.getCompletedTopics(), 3) >= 2) unlocked.add(4);
        if (countCompletedInLevel(progress.getCompletedTopics(), 4) >= 2) unlocked.add(5);
        progress.setUnlockedLevels(unlocked);
        progress.setUpdatedAt(Instant.now());

        questRepository.save(progress);

        Map<String, Object> res = new HashMap<>();
        res.put("success", true);
        res.put("topicId", topicId);
        res.put("newlyCompleted", newlyCompleted);
        res.put("totalPoints", progress.getTotalPoints());
        res.put("unlockedLevels", progress.getUnlockedLevels());

        return ResponseEntity.ok(res);
    }

    /**
     * Completes a quest challenge track and grants reward points.
     */
    @PostMapping("/complete-challenge")
    public ResponseEntity<?> completeChallenge(@RequestBody Map<String, Object> request) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User candidate = userRepository.findByEmail(auth.getName()).orElse(null);
        if (candidate == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        String challengeId = (String) request.get("challengeId");
        int rewardPoints = request.get("points") != null ? Integer.parseInt(request.get("points").toString()) : 100;

        QuestProgress progress = questRepository.findByCandidateId(candidate.getId())
                .orElseGet(() -> new QuestProgress(candidate.getId()));

        boolean newlyCompleted = progress.getCompletedChallenges().add(challengeId);
        if (newlyCompleted) {
            progress.setTotalPoints(progress.getTotalPoints() + rewardPoints);
        }
        progress.setUpdatedAt(Instant.now());
        questRepository.save(progress);

        Map<String, Object> res = new HashMap<>();
        res.put("success", true);
        res.put("challengeId", challengeId);
        res.put("newlyCompleted", newlyCompleted);
        res.put("totalPoints", progress.getTotalPoints());

        return ResponseEntity.ok(res);
    }

    /**
     * AI Mentor Contextual Advice endpoint tailored to candidate journey.
     */
    @GetMapping("/mentor")
    public ResponseEntity<?> getMentorGuidance() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User candidate = userRepository.findByEmail(auth.getName()).orElse(null);
        if (candidate == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        QuestProgress progress = questRepository.findByCandidateId(candidate.getId())
                .orElseGet(() -> new QuestProgress(candidate.getId()));

        List<InterviewSession> sessions = sessionRepository.findByCandidateId(candidate.getId());
        List<InterviewSession> completed = sessions.stream()
                .filter(s -> "COMPLETED".equals(s.getStatus()))
                .collect(Collectors.toList());

        String message = "Welcome to AI Interview Quest! Start with Level 1 Programming Basics to calibrate your foundational depth.";
        String focusTopic = "Variables & Control Flow";
        String strategyTip = "Focus on clearly explaining time and space complexity (Big-O) aloud before jumping into code.";

        int level = progress.getCurrentLevel();
        if (level == 2) {
            message = "Great foundation! In Level 2 (Data Structures), practice explaining memory pointer layouts for Linked Lists vs contiguous Arrays.";
            focusTopic = "Arrays & Linked Lists";
            strategyTip = "Use the two-pointer or sliding window technique when solving array subarray problems.";
        } else if (level == 3) {
            message = "Level 3 Web Development unlocked! Recruiters often test event loops, virtual DOM reconciliation, and REST idempotency.";
            focusTopic = "React Lifecycle & Asynchronous JavaScript";
            strategyTip = "Explain the difference between optimistic UI updates vs server-side validation.";
        } else if (level == 4) {
            message = "Advanced territory! For Dynamic Programming and Recursion, always identify optimal substructure and overlapping subproblems first.";
            focusTopic = "Dynamic Programming & Graph Traversals";
            strategyTip = "Start with a naive recursive top-down approach with memoization, then demonstrate bottom-up tabulation.";
        } else if (level >= 5) {
            message = "Elite Level 5 Challenges! Focus on trade-offs (CAP theorem, database sharding, latency vs throughput) in System Design rounds.";
            focusTopic = "System Design & Distributed Patterns";
            strategyTip = "Drive the discussion by asking clarifying questions about throughput (QPS), data volume, and read/write ratios.";
        }

        Map<String, Object> guidance = new HashMap<>();
        guidance.put("message", message);
        guidance.put("focusTopic", focusTopic);
        guidance.put("strategyTip", strategyTip);
        guidance.put("currentLevel", level);

        return ResponseEntity.ok(guidance);
    }

    private int countCompletedInLevel(Set<String> completedTopics, int level) {
        if (completedTopics == null || completedTopics.isEmpty()) return 0;
        int count = 0;
        for (String topic : completedTopics) {
            if (topic.startsWith("lvl" + level + "_") || topic.startsWith("level" + level + "_")) {
                count++;
            }
        }
        return count;
    }

    private Map<String, Object> createAchievement(String id, String title, String description, String icon, boolean unlocked) {
        Map<String, Object> a = new HashMap<>();
        a.put("id", id);
        a.put("title", title);
        a.put("description", description);
        a.put("icon", icon);
        a.put("unlocked", unlocked);
        return a;
    }
}
