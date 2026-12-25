package com.aiinterview.dto;

import java.time.Instant;

/**
 * Data Transfer Object representing session info mapped with candidate details and anti-cheating audit variables.
 */
public class RecruiterSessionResponse {
    private String sessionId;
    private String candidateId;
    private String candidateName;
    private String candidateEmail;
    private String jobTitle;
    private String techStack;
    private int experienceYears;
    private Integer overallScore;
    private String status;
    private Instant createdAt;
    private int tabSwitchesCount;
    private int cameraOutagesCount;

    public RecruiterSessionResponse() {
    }

    public RecruiterSessionResponse(String sessionId, String candidateId, String candidateName, String candidateEmail,
                                    String jobTitle, String techStack, int experienceYears, Integer overallScore,
                                    String status, Instant createdAt, int tabSwitchesCount, int cameraOutagesCount) {
        this.sessionId = sessionId;
        this.candidateId = candidateId;
        this.candidateName = candidateName;
        this.candidateEmail = candidateEmail;
        this.jobTitle = jobTitle;
        this.techStack = techStack;
        this.experienceYears = experienceYears;
        this.overallScore = overallScore;
        this.status = status;
        this.createdAt = createdAt;
        this.tabSwitchesCount = tabSwitchesCount;
        this.cameraOutagesCount = cameraOutagesCount;
    }

    // Getters and Setters
    public String getSessionId() {
        return sessionId;
    }

    public void setSessionId(String sessionId) {
        this.sessionId = sessionId;
    }

    public String getCandidateId() {
        return candidateId;
    }

    public void setCandidateId(String candidateId) {
        this.candidateId = candidateId;
    }

    public String getCandidateName() {
        return candidateName;
    }

    public void setCandidateName(String candidateName) {
        this.candidateName = candidateName;
    }

    public String getCandidateEmail() {
        return candidateEmail;
    }

    public void setCandidateEmail(String candidateEmail) {
        this.candidateEmail = candidateEmail;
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

    public Integer getOverallScore() {
        return overallScore;
    }

    public void setOverallScore(Integer overallScore) {
        this.overallScore = overallScore;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(Instant createdAt) {
        this.createdAt = createdAt;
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

    public static RecruiterSessionResponseBuilder builder() {
        return new RecruiterSessionResponseBuilder();
    }

    public static class RecruiterSessionResponseBuilder {
        private String sessionId;
        private String candidateId;
        private String candidateName;
        private String candidateEmail;
        private String jobTitle;
        private String techStack;
        private int experienceYears;
        private Integer overallScore;
        private String status;
        private Instant createdAt;
        private int tabSwitchesCount;
        private int cameraOutagesCount;

        RecruiterSessionResponseBuilder() {
        }

        public RecruiterSessionResponseBuilder sessionId(String sessionId) {
            this.sessionId = sessionId;
            return this;
        }

        public RecruiterSessionResponseBuilder candidateId(String candidateId) {
            this.candidateId = candidateId;
            return this;
        }

        public RecruiterSessionResponseBuilder candidateName(String candidateName) {
            this.candidateName = candidateName;
            return this;
        }

        public RecruiterSessionResponseBuilder candidateEmail(String candidateEmail) {
            this.candidateEmail = candidateEmail;
            return this;
        }

        public RecruiterSessionResponseBuilder jobTitle(String jobTitle) {
            this.jobTitle = jobTitle;
            return this;
        }

        public RecruiterSessionResponseBuilder techStack(String techStack) {
            this.techStack = techStack;
            return this;
        }

        public RecruiterSessionResponseBuilder experienceYears(int experienceYears) {
            this.experienceYears = experienceYears;
            return this;
        }

        public RecruiterSessionResponseBuilder overallScore(Integer overallScore) {
            this.overallScore = overallScore;
            return this;
        }

        public RecruiterSessionResponseBuilder status(String status) {
            this.status = status;
            return this;
        }

        public RecruiterSessionResponseBuilder createdAt(Instant createdAt) {
            this.createdAt = createdAt;
            return this;
        }

        public RecruiterSessionResponseBuilder tabSwitchesCount(int tabSwitchesCount) {
            this.tabSwitchesCount = tabSwitchesCount;
            return this;
        }

        public RecruiterSessionResponseBuilder cameraOutagesCount(int cameraOutagesCount) {
            this.cameraOutagesCount = cameraOutagesCount;
            return this;
        }

        public RecruiterSessionResponse build() {
            return new RecruiterSessionResponse(sessionId, candidateId, candidateName, candidateEmail, jobTitle,
                    techStack, experienceYears, overallScore, status, createdAt, tabSwitchesCount, cameraOutagesCount);
        }
    }
}
