package com.aiinterview.dto;

import com.fasterxml.jackson.annotation.JsonProperty;

/**
 * Data Transfer Object containing the active question payload yielded to the client.
 */
public class QuestionResponse {
    private String sessionId;
    private String questionText;
    private int currentQuestionIndex;
    private int maxQuestions;

    @JsonProperty("isCompleted")
    private boolean isCompleted;

    public QuestionResponse() {
    }

    public QuestionResponse(String sessionId, String questionText, int currentQuestionIndex, int maxQuestions, boolean isCompleted) {
        this.sessionId = sessionId;
        this.questionText = questionText;
        this.currentQuestionIndex = currentQuestionIndex;
        this.maxQuestions = maxQuestions;
        this.isCompleted = isCompleted;
    }

    // Getters and Setters
    public String getSessionId() {
        return sessionId;
    }

    public void setSessionId(String sessionId) {
        this.sessionId = sessionId;
    }

    public String getQuestionText() {
        return questionText;
    }

    public void setQuestionText(String questionText) {
        this.questionText = questionText;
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

    @JsonProperty("isCompleted")
    public boolean isCompleted() {
        return isCompleted;
    }

    @JsonProperty("isCompleted")
    public void setCompleted(boolean completed) {
        isCompleted = completed;
    }

    public static QuestionResponseBuilder builder() {
        return new QuestionResponseBuilder();
    }

    public static class QuestionResponseBuilder {
        private String sessionId;
        private String questionText;
        private int currentQuestionIndex;
        private int maxQuestions;
        private boolean isCompleted;

        QuestionResponseBuilder() {
        }

        public QuestionResponseBuilder sessionId(String sessionId) {
            this.sessionId = sessionId;
            return this;
        }

        public QuestionResponseBuilder questionText(String questionText) {
            this.questionText = questionText;
            return this;
        }

        public QuestionResponseBuilder currentQuestionIndex(int currentQuestionIndex) {
            this.currentQuestionIndex = currentQuestionIndex;
            return this;
        }

        public QuestionResponseBuilder maxQuestions(int maxQuestions) {
            this.maxQuestions = maxQuestions;
            return this;
        }

        public QuestionResponseBuilder isCompleted(boolean isCompleted) {
            this.isCompleted = isCompleted;
            return this;
        }

        public QuestionResponse build() {
            return new QuestionResponse(sessionId, questionText, currentQuestionIndex, maxQuestions, isCompleted);
        }
    }
}
