package com.aiinterview.dto;

import com.aiinterview.model.InterviewQuestion;
import java.util.List;

/**
 * Data Transfer Object containing the complete AI evaluation details and anti-cheating audit counters.
 */
public class EvaluationReportResponse {
    private String sessionId;
    private String jobTitle;
    private String techStack;
    private int experienceYears;
    private Integer overallScore;
    private Integer technicalScore;
    private Integer communicationScore;
    private Integer problemSolvingScore;
    private String summary;
    private List<String> strengths;
    private List<String> improvements;
    private List<String> learningRoadmap;
    private List<InterviewQuestion> questions;
    private int tabSwitchesCount;
    private int cameraOutagesCount;

    // Voice AI Upgrade additions
    private Integer confidenceScore;
    private List<String> weaknesses;
    private List<String> missingConcepts;
    private List<String> recommendedAnswers;
    private List<String> topicsToStudy;
    private List<String> recommendedLearningResources;

    public EvaluationReportResponse() {
    }

    public EvaluationReportResponse(String sessionId, String jobTitle, String techStack, int experienceYears,
                                    Integer overallScore, Integer technicalScore, Integer communicationScore,
                                    Integer problemSolvingScore, String summary, List<String> strengths,
                                    List<String> improvements, List<String> learningRoadmap,
                                    List<InterviewQuestion> questions, int tabSwitchesCount, int cameraOutagesCount,
                                    Integer confidenceScore, List<String> weaknesses, List<String> missingConcepts,
                                    List<String> recommendedAnswers, List<String> topicsToStudy,
                                    List<String> recommendedLearningResources) {
        this.sessionId = sessionId;
        this.jobTitle = jobTitle;
        this.techStack = techStack;
        this.experienceYears = experienceYears;
        this.overallScore = overallScore;
        this.technicalScore = technicalScore;
        this.communicationScore = communicationScore;
        this.problemSolvingScore = problemSolvingScore;
        this.summary = summary;
        this.strengths = strengths;
        this.improvements = improvements;
        this.learningRoadmap = learningRoadmap;
        this.questions = questions;
        this.tabSwitchesCount = tabSwitchesCount;
        this.cameraOutagesCount = cameraOutagesCount;
        this.confidenceScore = confidenceScore;
        this.weaknesses = weaknesses;
        this.missingConcepts = missingConcepts;
        this.recommendedAnswers = recommendedAnswers;
        this.topicsToStudy = topicsToStudy;
        this.recommendedLearningResources = recommendedLearningResources;
    }

    // Getters and Setters
    public String getSessionId() {
        return sessionId;
    }

    public void setSessionId(String sessionId) {
        this.sessionId = sessionId;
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

    public List<InterviewQuestion> getQuestions() {
        return questions;
    }

    public void setQuestions(List<InterviewQuestion> questions) {
        this.questions = questions;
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

    public static EvaluationReportResponseBuilder builder() {
        return new EvaluationReportResponseBuilder();
    }

    public static class EvaluationReportResponseBuilder {
        private String sessionId;
        private String jobTitle;
        private String techStack;
        private int experienceYears;
        private Integer overallScore;
        private Integer technicalScore;
        private Integer communicationScore;
        private Integer problemSolvingScore;
        private String summary;
        private List<String> strengths;
        private List<String> improvements;
        private List<String> learningRoadmap;
        private List<InterviewQuestion> questions;
        private int tabSwitchesCount;
        private int cameraOutagesCount;
        private Integer confidenceScore;
        private List<String> weaknesses;
        private List<String> missingConcepts;
        private List<String> recommendedAnswers;
        private List<String> topicsToStudy;
        private List<String> recommendedLearningResources;

        EvaluationReportResponseBuilder() {
        }

        public EvaluationReportResponseBuilder sessionId(String sessionId) {
            this.sessionId = sessionId;
            return this;
        }

        public EvaluationReportResponseBuilder jobTitle(String jobTitle) {
            this.jobTitle = jobTitle;
            return this;
        }

        public EvaluationReportResponseBuilder techStack(String techStack) {
            this.techStack = techStack;
            return this;
        }

        public EvaluationReportResponseBuilder experienceYears(int experienceYears) {
            this.experienceYears = experienceYears;
            return this;
        }

        public EvaluationReportResponseBuilder overallScore(Integer overallScore) {
            this.overallScore = overallScore;
            return this;
        }

        public EvaluationReportResponseBuilder technicalScore(Integer technicalScore) {
            this.technicalScore = technicalScore;
            return this;
        }

        public EvaluationReportResponseBuilder communicationScore(Integer communicationScore) {
            this.communicationScore = communicationScore;
            return this;
        }

        public EvaluationReportResponseBuilder problemSolvingScore(Integer problemSolvingScore) {
            this.problemSolvingScore = problemSolvingScore;
            return this;
        }

        public EvaluationReportResponseBuilder summary(String summary) {
            this.summary = summary;
            return this;
        }

        public EvaluationReportResponseBuilder strengths(List<String> strengths) {
            this.strengths = strengths;
            return this;
        }

        public EvaluationReportResponseBuilder improvements(List<String> improvements) {
            this.improvements = improvements;
            return this;
        }

        public EvaluationReportResponseBuilder learningRoadmap(List<String> learningRoadmap) {
            this.learningRoadmap = learningRoadmap;
            return this;
        }

        public EvaluationReportResponseBuilder questions(List<InterviewQuestion> questions) {
            this.questions = questions;
            return this;
        }

        public EvaluationReportResponseBuilder tabSwitchesCount(int tabSwitchesCount) {
            this.tabSwitchesCount = tabSwitchesCount;
            return this;
        }

        public EvaluationReportResponseBuilder cameraOutagesCount(int cameraOutagesCount) {
            this.cameraOutagesCount = cameraOutagesCount;
            return this;
        }

        public EvaluationReportResponseBuilder confidenceScore(Integer confidenceScore) {
            this.confidenceScore = confidenceScore;
            return this;
        }

        public EvaluationReportResponseBuilder weaknesses(List<String> weaknesses) {
            this.weaknesses = weaknesses;
            return this;
        }

        public EvaluationReportResponseBuilder missingConcepts(List<String> missingConcepts) {
            this.missingConcepts = missingConcepts;
            return this;
        }

        public EvaluationReportResponseBuilder recommendedAnswers(List<String> recommendedAnswers) {
            this.recommendedAnswers = recommendedAnswers;
            return this;
        }

        public EvaluationReportResponseBuilder topicsToStudy(List<String> topicsToStudy) {
            this.topicsToStudy = topicsToStudy;
            return this;
        }

        public EvaluationReportResponseBuilder recommendedLearningResources(List<String> recommendedLearningResources) {
            this.recommendedLearningResources = recommendedLearningResources;
            return this;
        }

        public EvaluationReportResponse build() {
            return new EvaluationReportResponse(sessionId, jobTitle, techStack, experienceYears, overallScore,
                    technicalScore, communicationScore, problemSolvingScore, summary, strengths, improvements,
                    learningRoadmap, questions, tabSwitchesCount, cameraOutagesCount, confidenceScore, weaknesses,
                    missingConcepts, recommendedAnswers, topicsToStudy, recommendedLearningResources);
        }
    }
}
