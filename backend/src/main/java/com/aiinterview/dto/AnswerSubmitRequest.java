package com.aiinterview.dto;

/**
 * Data Transfer Object for candidate answer submissions.
 */
public class AnswerSubmitRequest {
    private String sessionId;
    private String answerText;

    public AnswerSubmitRequest() {
    }

    public AnswerSubmitRequest(String sessionId, String answerText) {
        this.sessionId = sessionId;
        this.answerText = answerText;
    }

    // Getters and Setters
    public String getSessionId() {
        return sessionId;
    }

    public void setSessionId(String sessionId) {
        this.sessionId = sessionId;
    }

    public String getAnswerText() {
        return answerText;
    }

    public void setAnswerText(String answerText) {
        this.answerText = answerText;
    }
}
