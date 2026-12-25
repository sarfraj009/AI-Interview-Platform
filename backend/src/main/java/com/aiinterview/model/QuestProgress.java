package com.aiinterview.model;

import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;
import java.util.*;

/**
 * MongoDB document entity tracking candidate's gamified AI Interview Quest journey.
 */
@Document(collection = "quest_progress")
public class QuestProgress {

    @Id
    private String id;

    @Indexed(unique = true)
    private String candidateId;

    private int currentLevel = 1;
    private Set<Integer> unlockedLevels = new HashSet<>(Arrays.asList(1));
    private Set<String> completedTopics = new HashSet<>();
    private Set<String> completedChallenges = new HashSet<>();

    private int totalPoints = 150; // Starting baseline points
    private int streakDays = 1;
    private int questionsSolved = 0;
    private Instant lastActiveDate = Instant.now();

    private List<Map<String, Object>> achievements = new ArrayList<>();

    @CreatedDate
    private Instant createdAt;

    @LastModifiedDate
    private Instant updatedAt;

    public QuestProgress() {
    }

    public QuestProgress(String candidateId) {
        this.candidateId = candidateId;
        this.currentLevel = 1;
        this.unlockedLevels = new HashSet<>(Arrays.asList(1));
        this.completedTopics = new HashSet<>();
        this.completedChallenges = new HashSet<>();
        this.totalPoints = 150;
        this.streakDays = 1;
        this.questionsSolved = 0;
        this.lastActiveDate = Instant.now();
        this.achievements = new ArrayList<>();
    }

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getCandidateId() {
        return candidateId;
    }

    public void setCandidateId(String candidateId) {
        this.candidateId = candidateId;
    }

    public int getCurrentLevel() {
        return currentLevel;
    }

    public void setCurrentLevel(int currentLevel) {
        this.currentLevel = currentLevel;
    }

    public Set<Integer> getUnlockedLevels() {
        return unlockedLevels;
    }

    public void setUnlockedLevels(Set<Integer> unlockedLevels) {
        this.unlockedLevels = unlockedLevels;
    }

    public Set<String> getCompletedTopics() {
        return completedTopics;
    }

    public void setCompletedTopics(Set<String> completedTopics) {
        this.completedTopics = completedTopics;
    }

    public Set<String> getCompletedChallenges() {
        return completedChallenges;
    }

    public void setCompletedChallenges(Set<String> completedChallenges) {
        this.completedChallenges = completedChallenges;
    }

    public int getTotalPoints() {
        return totalPoints;
    }

    public void setTotalPoints(int totalPoints) {
        this.totalPoints = totalPoints;
    }

    public int getStreakDays() {
        return streakDays;
    }

    public void setStreakDays(int streakDays) {
        this.streakDays = streakDays;
    }

    public int getQuestionsSolved() {
        return questionsSolved;
    }

    public void setQuestionsSolved(int questionsSolved) {
        this.questionsSolved = questionsSolved;
    }

    public Instant getLastActiveDate() {
        return lastActiveDate;
    }

    public void setLastActiveDate(Instant lastActiveDate) {
        this.lastActiveDate = lastActiveDate;
    }

    public List<Map<String, Object>> getAchievements() {
        return achievements;
    }

    public void setAchievements(List<Map<String, Object>> achievements) {
        this.achievements = achievements;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(Instant createdAt) {
        this.createdAt = createdAt;
    }

    public Instant getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(Instant updatedAt) {
        this.updatedAt = updatedAt;
    }
}
