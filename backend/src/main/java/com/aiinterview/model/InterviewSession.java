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
 * MongoDB document representing an interview session.
 */
@Document(collection = "interview_sessions")
public class InterviewSession {

    @Id
    private String id;

    @Indexed
    private String candidateId;

    private String jobTitle;
    private String techStack;
    private int experienceYears;
    private String interviewType = "TECHNICAL"; // "TECHNICAL", "HR", "BEHAVIORAL", "MIXED"
    private String difficulty = "MEDIUM"; // "EASY", "MEDIUM", "HARD", "ADAPTIVE"
    private int durationMinutes = 15;
    private String category;
    private String resumeText;
    private String status; // "IN_PROGRESS", "COMPLETED"

    private List<InterviewQuestion> questions = new ArrayList<>();
    private int currentQuestionIndex;
    private int maxQuestions;

    // Milestone 5 additions
    private Integer overallScore;
    private Integer technicalScore;
    private Integer communicationScore;
    private Integer problemSolvingScore;
    private String summary;
    private List<String> strengths = new ArrayList<>();
    private List<String> improvements = new ArrayList<>();
    private List<String> learningRoadmap = new ArrayList<>();

    // Milestone 7 additions
    private int tabSwitchesCount;
    private int cameraOutagesCount;
    private String resumeFileUrl;

    // Voice AI Upgrade additions
    private Integer confidenceScore;
    private List<String> weaknesses = new ArrayList<>();
    private List<String> missingConcepts = new ArrayList<>();
    private List<String> recommendedAnswers = new ArrayList<>();
    private List<String> topicsToStudy = new ArrayList<>();
    private List<String> recommendedLearningResources = new ArrayList<>();

    // Profile Dashboard integration upgrades
    private String role;
    private Integer score;
    private Instant completedAt;
    private Long duration;
    private Integer totalQuestionsAsked;
    private String interviewSummary;

    @CreatedDate
    private Instant createdAt;

    @LastModifiedDate
    private Instant updatedAt;

    public InterviewSession() {
    }

    public InterviewSession(String id, String candidateId, String jobTitle, String techStack, int experienceYears,
                            String resumeText, String status, List<InterviewQuestion> questions,
                            int currentQuestionIndex, int maxQuestions, Integer overallScore, Integer technicalScore,
                            Integer communicationScore, Integer problemSolvingScore, String summary,
                            List<String> strengths, List<String> improvements, List<String> learningRoadmap,
                            int tabSwitchesCount, int cameraOutagesCount, String resumeFileUrl,
                            Integer confidenceScore, List<String> weaknesses, List<String> missingConcepts,
                            List<String> recommendedAnswers, List<String> topicsToStudy,
                            List<String> recommendedLearningResources, Instant createdAt, Instant updatedAt) {
        this.id = id;
        this.candidateId = candidateId;
        this.jobTitle = jobTitle;
        this.techStack = techStack;
        this.experienceYears = experienceYears;
        this.resumeText = resumeText;
        this.status = status;
        this.questions = questions != null ? questions : new ArrayList<>();
        this.currentQuestionIndex = currentQuestionIndex;
        this.maxQuestions = maxQuestions;
        this.overallScore = overallScore;
        this.technicalScore = technicalScore;
        this.communicationScore = communicationScore;
        this.problemSolvingScore = problemSolvingScore;
        this.summary = summary;
        this.strengths = strengths != null ? strengths : new ArrayList<>();
        this.improvements = improvements != null ? improvements : new ArrayList<>();
        this.learningRoadmap = learningRoadmap != null ? learningRoadmap : new ArrayList<>();
        this.tabSwitchesCount = tabSwitchesCount;
        this.cameraOutagesCount = cameraOutagesCount;
        this.resumeFileUrl = resumeFileUrl;
        this.confidenceScore = confidenceScore;
        this.weaknesses = weaknesses != null ? weaknesses : new ArrayList<>();
        this.missingConcepts = missingConcepts != null ? missingConcepts : new ArrayList<>();
        this.recommendedAnswers = recommendedAnswers != null ? recommendedAnswers : new ArrayList<>();
        this.topicsToStudy = topicsToStudy != null ? topicsToStudy : new ArrayList<>();
        this.recommendedLearningResources = recommendedLearningResources != null ? recommendedLearningResources : new ArrayList<>();
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
    }

    // Getters and Setters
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

    public String getJobTitle() {
        return jobTitle;
    }

    public void setJobTitle(String jobTitle) {
        this.jobTitle = jobTitle;
    }

    public String getTechStack() {
        return techStack;
    }

    public void setTechStack(String techStack) {
        this.techStack = techStack;
    }

    public int getExperienceYears() {
        return experienceYears;
    }

    public void setExperienceYears(int experienceYears) {
        this.experienceYears = experienceYears;
    }

    public String getResumeText() {
        return resumeText;
    }

    public void setResumeText(String resumeText) {
        this.resumeText = resumeText;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public List<InterviewQuestion> getQuestions() {
        return questions;
    }

    public void setQuestions(List<InterviewQuestion> questions) {
        this.questions = questions;
    }

    public int getCurrentQuestionIndex() {
        return currentQuestionIndex;
    }

    public void setCurrentQuestionIndex(int currentQuestionIndex) {
        this.currentQuestionIndex = currentQuestionIndex;
    }

    public int getMaxQuestions() {
        return maxQuestions;
    }

    public void setMaxQuestions(int maxQuestions) {
        this.maxQuestions = maxQuestions;
    }

    public Integer getOverallScore() {
        return overallScore;
    }

    public void setOverallScore(Integer overallScore) {
        this.overallScore = overallScore;
    }

    public Integer getTechnicalScore() {
        return technicalScore;
    }

    public void setTechnicalScore(Integer technicalScore) {
        this.technicalScore = technicalScore;
    }

    public Integer getCommunicationScore() {
        return communicationScore;
    }

    public void setCommunicationScore(Integer communicationScore) {
        this.communicationScore = communicationScore;
    }

    public Integer getProblemSolvingScore() {
        return problemSolvingScore;
    }

    public void setProblemSolvingScore(Integer problemSolvingScore) {
        this.problemSolvingScore = problemSolvingScore;
    }

    public String getSummary() {
        return summary;
    }

    public void setSummary(String summary) {
        this.summary = summary;
    }

    public List<String> getStrengths() {
        return strengths;
    }

    public void setStrengths(List<String> strengths) {
        this.strengths = strengths;
    }

    public List<String> getImprovements() {
        return improvements;
    }

    public void setImprovements(List<String> improvements) {
        this.improvements = improvements;
    }

    public List<String> getLearningRoadmap() {
        return learningRoadmap;
    }

    public void setLearningRoadmap(List<String> learningRoadmap) {
        this.learningRoadmap = learningRoadmap;
    }

    public int getTabSwitchesCount() {
        return tabSwitchesCount;
    }

    public void setTabSwitchesCount(int tabSwitchesCount) {
        this.tabSwitchesCount = tabSwitchesCount;
    }

    public int getCameraOutagesCount() {
        return cameraOutagesCount;
    }

    public void setCameraOutagesCount(int cameraOutagesCount) {
        this.cameraOutagesCount = cameraOutagesCount;
    }

    public String getResumeFileUrl() {
        return resumeFileUrl;
    }

    public void setResumeFileUrl(String resumeFileUrl) {
        this.resumeFileUrl = resumeFileUrl;
    }

    public Integer getConfidenceScore() {
        return confidenceScore;
    }

    public void setConfidenceScore(Integer confidenceScore) {
        this.confidenceScore = confidenceScore;
    }

    public List<String> getWeaknesses() {
        return weaknesses;
    }

    public void setWeaknesses(List<String> weaknesses) {
        this.weaknesses = weaknesses;
    }

    public List<String> getMissingConcepts() {
        return missingConcepts;
    }

    public void setMissingConcepts(List<String> missingConcepts) {
        this.missingConcepts = missingConcepts;
    }

    public List<String> getRecommendedAnswers() {
        return recommendedAnswers;
    }

    public void setRecommendedAnswers(List<String> recommendedAnswers) {
        this.recommendedAnswers = recommendedAnswers;
    }

    public List<String> getTopicsToStudy() {
        return topicsToStudy;
    }

    public void setTopicsToStudy(List<String> topicsToStudy) {
        this.topicsToStudy = topicsToStudy;
    }

    public List<String> getRecommendedLearningResources() {
        return recommendedLearningResources;
    }

    public void setRecommendedLearningResources(List<String> recommendedLearningResources) {
        this.recommendedLearningResources = recommendedLearningResources;
    }

    public String getRole() {
        return role;
    }

    public void setRole(String role) {
        this.role = role;
    }

    public Integer getScore() {
        return score;
    }

    public void setScore(Integer score) {
        this.score = score;
    }

    public Instant getCompletedAt() {
        return completedAt;
    }

    public void setCompletedAt(Instant completedAt) {
        this.completedAt = completedAt;
    }

    public Long getDuration() {
        return duration;
    }

    public void setDuration(Long duration) {
        this.duration = duration;
    }

    public Integer getTotalQuestionsAsked() {
        return totalQuestionsAsked;
    }

    public void setTotalQuestionsAsked(Integer totalQuestionsAsked) {
        this.totalQuestionsAsked = totalQuestionsAsked;
    }

    public String getInterviewSummary() {
        return interviewSummary;
    }

    public void setInterviewSummary(String interviewSummary) {
        this.interviewSummary = interviewSummary;
    }

    public String getInterviewType() {
        return interviewType;
    }

    public void setInterviewType(String interviewType) {
        this.interviewType = interviewType;
    }

    public String getDifficulty() {
        return difficulty;
    }

    public void setDifficulty(String difficulty) {
        this.difficulty = difficulty;
    }

    public int getDurationMinutes() {
        return durationMinutes;
    }

    public void setDurationMinutes(int durationMinutes) {
        this.durationMinutes = durationMinutes;
    }

    public String getCategory() {
        return category;
    }

    public void setCategory(String category) {
        this.category = category;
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

    public static InterviewSessionBuilder builder() {
        return new InterviewSessionBuilder();
    }

    public static class InterviewSessionBuilder {
        private String id;
        private String candidateId;
        private String jobTitle;
        private String techStack;
        private int experienceYears;
        private String interviewType = "TECHNICAL";
        private String difficulty = "MEDIUM";
        private int durationMinutes = 15;
        private String category;
        private String resumeText;
        private String status;
        private List<InterviewQuestion> questions;
        private int currentQuestionIndex;
        private int maxQuestions;
        private Integer overallScore;
        private Integer technicalScore;
        private Integer communicationScore;
        private Integer problemSolvingScore;
        private String summary;
        private List<String> strengths;
        private List<String> improvements;
        private List<String> learningRoadmap;
        private int tabSwitchesCount;
        private int cameraOutagesCount;
        private String resumeFileUrl;
        private Integer confidenceScore;
        private List<String> weaknesses;
        private List<String> missingConcepts;
        private List<String> recommendedAnswers;
        private List<String> topicsToStudy;
        private List<String> recommendedLearningResources;

        // Profile Dashboard integration upgrades
        private String role;
        private Integer score;
        private Instant completedAt;
        private Long duration;
        private Integer totalQuestionsAsked;
        private String interviewSummary;

        private Instant createdAt;
        private Instant updatedAt;

        InterviewSessionBuilder() {
        }

        public InterviewSessionBuilder id(String id) {
            this.id = id;
            return this;
        }

        public InterviewSessionBuilder candidateId(String candidateId) {
            this.candidateId = candidateId;
            return this;
        }

        public InterviewSessionBuilder jobTitle(String jobTitle) {
            this.jobTitle = jobTitle;
            return this;
        }

        public InterviewSessionBuilder techStack(String techStack) {
            this.techStack = techStack;
            return this;
        }

        public InterviewSessionBuilder experienceYears(int experienceYears) {
            this.experienceYears = experienceYears;
            return this;
        }

        public InterviewSessionBuilder resumeText(String resumeText) {
            this.resumeText = resumeText;
            return this;
        }

        public InterviewSessionBuilder status(String status) {
            this.status = status;
            return this;
        }

        public InterviewSessionBuilder questions(List<InterviewQuestion> questions) {
            this.questions = questions;
            return this;
        }

        public InterviewSessionBuilder currentQuestionIndex(int currentQuestionIndex) {
            this.currentQuestionIndex = currentQuestionIndex;
            return this;
        }

        public InterviewSessionBuilder maxQuestions(int maxQuestions) {
            this.maxQuestions = maxQuestions;
            return this;
        }

        public InterviewSessionBuilder overallScore(Integer overallScore) {
            this.overallScore = overallScore;
            return this;
        }

        public InterviewSessionBuilder technicalScore(Integer technicalScore) {
            this.technicalScore = technicalScore;
            return this;
        }

        public InterviewSessionBuilder communicationScore(Integer communicationScore) {
            this.communicationScore = communicationScore;
            return this;
        }

        public InterviewSessionBuilder problemSolvingScore(Integer problemSolvingScore) {
            this.problemSolvingScore = problemSolvingScore;
            return this;
        }

        public InterviewSessionBuilder summary(String summary) {
            this.summary = summary;
            return this;
        }

        public InterviewSessionBuilder strengths(List<String> strengths) {
            this.strengths = strengths;
            return this;
        }

        public InterviewSessionBuilder improvements(List<String> improvements) {
            this.improvements = improvements;
            return this;
        }

        public InterviewSessionBuilder learningRoadmap(List<String> learningRoadmap) {
            this.learningRoadmap = learningRoadmap;
            return this;
        }

        public InterviewSessionBuilder tabSwitchesCount(int tabSwitchesCount) {
            this.tabSwitchesCount = tabSwitchesCount;
            return this;
        }

        public InterviewSessionBuilder cameraOutagesCount(int cameraOutagesCount) {
            this.cameraOutagesCount = cameraOutagesCount;
            return this;
        }

        public InterviewSessionBuilder resumeFileUrl(String resumeFileUrl) {
            this.resumeFileUrl = resumeFileUrl;
            return this;
        }

        public InterviewSessionBuilder confidenceScore(Integer confidenceScore) {
            this.confidenceScore = confidenceScore;
            return this;
        }

        public InterviewSessionBuilder weaknesses(List<String> weaknesses) {
            this.weaknesses = weaknesses;
            return this;
        }

        public InterviewSessionBuilder missingConcepts(List<String> missingConcepts) {
            this.missingConcepts = missingConcepts;
            return this;
        }

        public InterviewSessionBuilder recommendedAnswers(List<String> recommendedAnswers) {
            this.recommendedAnswers = recommendedAnswers;
            return this;
        }

        public InterviewSessionBuilder topicsToStudy(List<String> topicsToStudy) {
            this.topicsToStudy = topicsToStudy;
            return this;
        }

        public InterviewSessionBuilder recommendedLearningResources(List<String> recommendedLearningResources) {
            this.recommendedLearningResources = recommendedLearningResources;
            return this;
        }

        public InterviewSessionBuilder role(String role) {
            this.role = role;
            return this;
        }

        public InterviewSessionBuilder score(Integer score) {
            this.score = score;
            return this;
        }

        public InterviewSessionBuilder completedAt(Instant completedAt) {
            this.completedAt = completedAt;
            return this;
        }

        public InterviewSessionBuilder duration(Long duration) {
            this.duration = duration;
            return this;
        }

        public InterviewSessionBuilder totalQuestionsAsked(Integer totalQuestionsAsked) {
            this.totalQuestionsAsked = totalQuestionsAsked;
            return this;
        }

        public InterviewSessionBuilder interviewSummary(String interviewSummary) {
            this.interviewSummary = interviewSummary;
            return this;
        }

        public InterviewSessionBuilder interviewType(String interviewType) {
            this.interviewType = interviewType;
            return this;
        }

        public InterviewSessionBuilder difficulty(String difficulty) {
            this.difficulty = difficulty;
            return this;
        }

        public InterviewSessionBuilder durationMinutes(int durationMinutes) {
            this.durationMinutes = durationMinutes;
            return this;
        }

        public InterviewSessionBuilder category(String category) {
            this.category = category;
            return this;
        }

        public InterviewSessionBuilder createdAt(Instant createdAt) {
            this.createdAt = createdAt;
            return this;
        }

        public InterviewSessionBuilder updatedAt(Instant updatedAt) {
            this.updatedAt = updatedAt;
            return this;
        }

        public InterviewSession build() {
            InterviewSession session = new InterviewSession(id, candidateId, jobTitle, techStack, experienceYears, resumeText,
                    status, questions, currentQuestionIndex, maxQuestions, overallScore, technicalScore,
                    communicationScore, problemSolvingScore, summary, strengths, improvements, learningRoadmap,
                    tabSwitchesCount, cameraOutagesCount, resumeFileUrl, confidenceScore, weaknesses, missingConcepts,
                    recommendedAnswers, topicsToStudy, recommendedLearningResources, createdAt, updatedAt);
            session.setRole(role);
            session.setScore(score);
            session.setCompletedAt(completedAt);
            session.setDuration(duration);
            session.setTotalQuestionsAsked(totalQuestionsAsked);
            session.setInterviewSummary(interviewSummary);
            session.setInterviewType(interviewType);
            session.setDifficulty(difficulty);
            session.setDurationMinutes(durationMinutes);
            session.setCategory(category);
            return session;
        }
    }
}
