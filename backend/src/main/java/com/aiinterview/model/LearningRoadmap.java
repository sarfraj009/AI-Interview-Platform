package com.aiinterview.model;

import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

/**
 * MongoDB document representing a personalized learning roadmap with interactive task checkboxes.
 */
@Document(collection = "learning_roadmaps")
public class LearningRoadmap {

    @Id
    private String id;

    @Indexed
    private String candidateId;
    private String candidateEmail;

    private String targetJobRole;
    private String targetInterviewDate;
    private int availableHoursPerWeek;

    private int totalTasks;
    private int completedTasks;
    private int progressPercent;

    private List<RoadmapTask> tasks = new ArrayList<>();
    private List<String> focusAreas = new ArrayList<>();

    @CreatedDate
    private Instant createdAt = Instant.now();

    @LastModifiedDate
    private Instant updatedAt = Instant.now();

    public LearningRoadmap() {
    }

    public static class RoadmapTask {
        private String id;
        private int weekNumber;
        private int dayNumber;
        private String title;
        private String description;
        private String category; // "Core Technical", "System Design", "Coding Practice", "HR / Behavioral", "Mock Revision"
        private String topic;
        private String resourceTitle;
        private String resourceUrl;
        private String practiceQuestion;
        private boolean completed;
        private Instant completedAt;

        public RoadmapTask() {
        }

        public RoadmapTask(String id, int weekNumber, int dayNumber, String title, String description, String category, String topic, String resourceTitle, String resourceUrl, String practiceQuestion) {
            this.id = id;
            this.weekNumber = weekNumber;
            this.dayNumber = dayNumber;
            this.title = title;
            this.description = description;
            this.category = category;
            this.topic = topic;
            this.resourceTitle = resourceTitle;
            this.resourceUrl = resourceUrl;
            this.practiceQuestion = practiceQuestion;
            this.completed = false;
        }

        public String getId() {
            return id;
        }

        public void setId(String id) {
            this.id = id;
        }

        public int getWeekNumber() {
            return weekNumber;
        }

        public void setWeekNumber(int weekNumber) {
            this.weekNumber = weekNumber;
        }

        public int getDayNumber() {
            return dayNumber;
        }

        public void setDayNumber(int dayNumber) {
            this.dayNumber = dayNumber;
        }

        public String getTitle() {
            return title;
        }

        public void setTitle(String title) {
            this.title = title;
        }

        public String getDescription() {
            return description;
        }

        public void setDescription(String description) {
            this.description = description;
        }

        public String getCategory() {
            return category;
        }

        public void setCategory(String category) {
            this.category = category;
        }

        public String getTopic() {
            return topic;
        }

        public void setTopic(String topic) {
            this.topic = topic;
        }

        public String getResourceTitle() {
            return resourceTitle;
        }

        public void setResourceTitle(String resourceTitle) {
            this.resourceTitle = resourceTitle;
        }

        public String getResourceUrl() {
            return resourceUrl;
        }

        public void setResourceUrl(String resourceUrl) {
            this.resourceUrl = resourceUrl;
        }

        public String getPracticeQuestion() {
            return practiceQuestion;
        }

        public void setPracticeQuestion(String practiceQuestion) {
            this.practiceQuestion = practiceQuestion;
        }

        public boolean isCompleted() {
            return completed;
        }

        public void setCompleted(boolean completed) {
            this.completed = completed;
        }

        public Instant getCompletedAt() {
            return completedAt;
        }

        public void setCompletedAt(Instant completedAt) {
            this.completedAt = completedAt;
        }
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

    public String getCandidateEmail() {
        return candidateEmail;
    }

    public void setCandidateEmail(String candidateEmail) {
        this.candidateEmail = candidateEmail;
    }

    public String getTargetJobRole() {
        return targetJobRole;
    }

    public void setTargetJobRole(String targetJobRole) {
        this.targetJobRole = targetJobRole;
    }

    public String getTargetInterviewDate() {
        return targetInterviewDate;
    }

    public void setTargetInterviewDate(String targetInterviewDate) {
        this.targetInterviewDate = targetInterviewDate;
    }

    public int getAvailableHoursPerWeek() {
        return availableHoursPerWeek;
    }

    public void setAvailableHoursPerWeek(int availableHoursPerWeek) {
        this.availableHoursPerWeek = availableHoursPerWeek;
    }

    public int getTotalTasks() {
        return totalTasks;
    }

    public void setTotalTasks(int totalTasks) {
        this.totalTasks = totalTasks;
    }

    public int getCompletedTasks() {
        return completedTasks;
    }

    public void setCompletedTasks(int completedTasks) {
        this.completedTasks = completedTasks;
    }

    public int getProgressPercent() {
        return progressPercent;
    }

    public void setProgressPercent(int progressPercent) {
        this.progressPercent = progressPercent;
    }

    public List<RoadmapTask> getTasks() {
        return tasks;
    }

    public void setTasks(List<RoadmapTask> tasks) {
        this.tasks = tasks != null ? tasks : new ArrayList<>();
    }

    public List<String> getFocusAreas() {
        return focusAreas;
    }

    public void setFocusAreas(List<String> focusAreas) {
        this.focusAreas = focusAreas != null ? focusAreas : new ArrayList<>();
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
