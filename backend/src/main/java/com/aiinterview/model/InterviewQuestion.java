package com.aiinterview.model;

import java.time.Instant;

/**
 * Nested sub-document tracking a single question, answer, and evaluation feedback.
 */
public class InterviewQuestion {

    private String questionText;
    private String candidateAnswer;
    private String evaluationFeedback;
    private Instant timestamp;
    
    // Milestone 5 additions
    private Integer score;
    private String feedback;

    // Voice AI Upgrade additions
    private int sequenceNumber;
    private String stage; // "INTRO", "TECHNICAL", "FOLLOW_UP", "BEHAVIORAL", "SYSTEM_DESIGN"

    // Model Correct/Suggested Answer additions
    private String suggestedAnswer;

    public InterviewQuestion() {
        this.timestamp = Instant.now();
    }

    public InterviewQuestion(String questionText) {
        this.questionText = questionText;
        this.timestamp = Instant.now();
    }

    public InterviewQuestion(String questionText, String candidateAnswer, String evaluationFeedback, Instant timestamp) {
        this.questionText = questionText;
        this.candidateAnswer = candidateAnswer;
        this.evaluationFeedback = evaluationFeedback;
        this.timestamp = timestamp;
    }

    public InterviewQuestion(String questionText, String candidateAnswer, String evaluationFeedback, Instant timestamp, Integer score, String feedback) {
        this.questionText = questionText;
        this.candidateAnswer = candidateAnswer;
        this.evaluationFeedback = evaluationFeedback;
        this.timestamp = timestamp;
        this.score = score;
        this.feedback = feedback;
    }

    public InterviewQuestion(String questionText, String candidateAnswer, String evaluationFeedback, Instant timestamp, Integer score, String feedback, int sequenceNumber, String stage) {
        this.questionText = questionText;
        this.candidateAnswer = candidateAnswer;
        this.evaluationFeedback = evaluationFeedback;
        this.timestamp = timestamp;
        this.score = score;
        this.feedback = feedback;
        this.sequenceNumber = sequenceNumber;
        this.stage = stage;
    }

    // Getters and Setters
    public String getQuestionText() {
        return questionText;
    }

    public void setQuestionText(String questionText) {
        this.questionText = questionText;
    }

    public String getCandidateAnswer() {
        return candidateAnswer;
    }

    public void setCandidateAnswer(String candidateAnswer) {
        this.candidateAnswer = candidateAnswer;
    }

    public String getEvaluationFeedback() {
        return evaluationFeedback;
    }

    public void setEvaluationFeedback(String evaluationFeedback) {
        this.evaluationFeedback = evaluationFeedback;
    }

    public Instant getTimestamp() {
        return timestamp;
    }

    public void setTimestamp(Instant timestamp) {
        this.timestamp = timestamp;
    }

    public Integer getScore() {
        return score;
    }

    public void setScore(Integer score) {
        this.score = score;
    }

    public String getFeedback() {
        return feedback;
    }

    public void setFeedback(String feedback) {
        this.feedback = feedback;
    }

    public int getSequenceNumber() {
        return sequenceNumber;
    }

    public void setSequenceNumber(int sequenceNumber) {
        this.sequenceNumber = sequenceNumber;
    }

    public String getStage() {
        return stage;
    }

    public void setStage(String stage) {
        this.stage = stage;
    }

    public String getSuggestedAnswer() {
        return suggestedAnswer;
    }

    public void setSuggestedAnswer(String suggestedAnswer) {
        this.suggestedAnswer = suggestedAnswer;
    }
}
