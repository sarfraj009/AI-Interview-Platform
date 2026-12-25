package com.aiinterview.dto;

/**
 * Data Transfer Object for initiating interview sessions.
 */
public class StartInterviewRequest {
    private String jobTitle;
    private String techStack;
    private int experienceYears;
    private String resumeText;
    private String resumeFileUrl;
    private String interviewType = "TECHNICAL";
    private String difficulty = "MEDIUM";
    private int durationMinutes = 15;
    private String category;

    public StartInterviewRequest() {
    }

    public StartInterviewRequest(String jobTitle, String techStack, int experienceYears, String resumeText, String resumeFileUrl) {
        this.jobTitle = jobTitle;
        this.techStack = techStack;
        this.experienceYears = experienceYears;
        this.resumeText = resumeText;
        this.resumeFileUrl = resumeFileUrl;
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

    // Getters and Setters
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

    public String getResumeFileUrl() {
        return resumeFileUrl;
    }

    public void setResumeFileUrl(String resumeFileUrl) {
        this.resumeFileUrl = resumeFileUrl;
    }
}
