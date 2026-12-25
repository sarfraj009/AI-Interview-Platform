package com.aiinterview.model;

import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * MongoDB document representing an in-depth resume analysis and ATS evaluation.
 */
@Document(collection = "resumes")
public class ResumeAnalysis {

    @Id
    private String id;

    @Indexed
    private String candidateId;

    private String candidateName;
    private String candidateEmail;

    private String fileName;
    private long fileSizeBytes;
    private String fileType; // PDF, DOCX
    private String fileUrl;

    private String parsedText;
    private List<String> extractedSkills = new ArrayList<>();
    private List<String> education = new ArrayList<>();
    private int experienceYears;
    private List<String> projects = new ArrayList<>();
    private List<String> certifications = new ArrayList<>();

    private String targetJobTitle;
    private String targetJobDescription;

    // ATS compatibility scoring (0 - 100)
    private int atsScore;
    private Map<String, Object> atsBreakdown = new HashMap<>(); // keywordScore, formatScore, experienceScore, skillsScore
    private String atsExplanation;

    private List<String> matchingSkills = new ArrayList<>();
    private List<String> missingSkills = new ArrayList<>();
    private List<Map<String, String>> bulletPointImprovements = new ArrayList<>(); // original, improved, explanation
    private List<String> recommendedInterviewQuestions = new ArrayList<>();
    private String overallSummary;

    @CreatedDate
    private Instant createdAt = Instant.now();

    public ResumeAnalysis() {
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

    public String getFileName() {
        return fileName;
    }

    public void setFileName(String fileName) {
        this.fileName = fileName;
    }

    public long getFileSizeBytes() {
        return fileSizeBytes;
    }

    public void setFileSizeBytes(long fileSizeBytes) {
        this.fileSizeBytes = fileSizeBytes;
    }

    public String getFileType() {
        return fileType;
    }

    public void setFileType(String fileType) {
        this.fileType = fileType;
    }

    public String getFileUrl() {
        return fileUrl;
    }

    public void setFileUrl(String fileUrl) {
        this.fileUrl = fileUrl;
    }

    public String getParsedText() {
        return parsedText;
    }

    public void setParsedText(String parsedText) {
        this.parsedText = parsedText;
    }

    public List<String> getExtractedSkills() {
        return extractedSkills;
    }

    public void setExtractedSkills(List<String> extractedSkills) {
        this.extractedSkills = extractedSkills != null ? extractedSkills : new ArrayList<>();
    }

    public List<String> getEducation() {
        return education;
    }

    public void setEducation(List<String> education) {
        this.education = education != null ? education : new ArrayList<>();
    }

    public int getExperienceYears() {
        return experienceYears;
    }

    public void setExperienceYears(int experienceYears) {
        this.experienceYears = experienceYears;
    }

    public List<String> getProjects() {
        return projects;
    }

    public void setProjects(List<String> projects) {
        this.projects = projects != null ? projects : new ArrayList<>();
    }

    public List<String> getCertifications() {
        return certifications;
    }

    public void setCertifications(List<String> certifications) {
        this.certifications = certifications != null ? certifications : new ArrayList<>();
    }

    public String getTargetJobTitle() {
        return targetJobTitle;
    }

    public void setTargetJobTitle(String targetJobTitle) {
        this.targetJobTitle = targetJobTitle;
    }

    public String getTargetJobDescription() {
        return targetJobDescription;
    }

    public void setTargetJobDescription(String targetJobDescription) {
        this.targetJobDescription = targetJobDescription;
    }

    public int getAtsScore() {
        return atsScore;
    }

    public void setAtsScore(int atsScore) {
        this.atsScore = atsScore;
    }

    public Map<String, Object> getAtsBreakdown() {
        return atsBreakdown;
    }

    public void setAtsBreakdown(Map<String, Object> atsBreakdown) {
        this.atsBreakdown = atsBreakdown != null ? atsBreakdown : new HashMap<>();
    }

    public String getAtsExplanation() {
        return atsExplanation;
    }

    public void setAtsExplanation(String atsExplanation) {
        this.atsExplanation = atsExplanation;
    }

    public List<String> getMatchingSkills() {
        return matchingSkills;
    }

    public void setMatchingSkills(List<String> matchingSkills) {
        this.matchingSkills = matchingSkills != null ? matchingSkills : new ArrayList<>();
    }

    public List<String> getMissingSkills() {
        return missingSkills;
    }

    public void setMissingSkills(List<String> missingSkills) {
        this.missingSkills = missingSkills != null ? missingSkills : new ArrayList<>();
    }

    public List<Map<String, String>> getBulletPointImprovements() {
        return bulletPointImprovements;
    }

    public void setBulletPointImprovements(List<Map<String, String>> bulletPointImprovements) {
        this.bulletPointImprovements = bulletPointImprovements != null ? bulletPointImprovements : new ArrayList<>();
    }

    public List<String> getRecommendedInterviewQuestions() {
        return recommendedInterviewQuestions;
    }

    public void setRecommendedInterviewQuestions(List<String> recommendedInterviewQuestions) {
        this.recommendedInterviewQuestions = recommendedInterviewQuestions != null ? recommendedInterviewQuestions : new ArrayList<>();
    }

    public String getOverallSummary() {
        return overallSummary;
    }

    public void setOverallSummary(String overallSummary) {
        this.overallSummary = overallSummary;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(Instant createdAt) {
        this.createdAt = createdAt;
    }
}
