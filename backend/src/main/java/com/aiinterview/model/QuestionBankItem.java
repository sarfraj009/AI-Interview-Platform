package com.aiinterview.model;

import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

/**
 * MongoDB document representing a categorized Question Bank entry.
 */
@Document(collection = "question_bank")
public class QuestionBankItem {

    @Id
    private String id;

    @Indexed
    private String category; // "HR", "JavaScript", "React", "Node.js", "Express.js", "MongoDB", "Java", "Python", "SQL", "DSA", "Operating Systems", "DBMS", "Computer Networks", "OOP", "System Design"

    private String difficulty; // "Easy", "Medium", "Hard"
    private String question;
    private String suggestedAnswer;
    private List<String> keyPoints = new ArrayList<>();
    private List<String> tags = new ArrayList<>();

    // User IDs who bookmarked this question
    private List<String> bookmarkedBy = new ArrayList<>();

    private int viewCount;

    @CreatedDate
    private Instant createdAt = Instant.now();

    public QuestionBankItem() {
    }

    public QuestionBankItem(String category, String difficulty, String question, String suggestedAnswer, List<String> keyPoints, List<String> tags) {
        this.category = category;
        this.difficulty = difficulty;
        this.question = question;
        this.suggestedAnswer = suggestedAnswer;
        this.keyPoints = keyPoints != null ? keyPoints : new ArrayList<>();
        this.tags = tags != null ? tags : new ArrayList<>();
    }

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getCategory() {
        return category;
    }

    public void setCategory(String category) {
        this.category = category;
    }

    public String getDifficulty() {
        return difficulty;
    }

    public void setDifficulty(String difficulty) {
        this.difficulty = difficulty;
    }

    public String getQuestion() {
        return question;
    }

    public void setQuestion(String question) {
        this.question = question;
    }

    public String getSuggestedAnswer() {
        return suggestedAnswer;
    }

    public void setSuggestedAnswer(String suggestedAnswer) {
        this.suggestedAnswer = suggestedAnswer;
    }

    public List<String> getKeyPoints() {
        return keyPoints;
    }

    public void setKeyPoints(List<String> keyPoints) {
        this.keyPoints = keyPoints != null ? keyPoints : new ArrayList<>();
    }

    public List<String> getTags() {
        return tags;
    }

    public void setTags(List<String> tags) {
        this.tags = tags != null ? tags : new ArrayList<>();
    }

    public List<String> getBookmarkedBy() {
        return bookmarkedBy;
    }

    public void setBookmarkedBy(List<String> bookmarkedBy) {
        this.bookmarkedBy = bookmarkedBy != null ? bookmarkedBy : new ArrayList<>();
    }

    public int getViewCount() {
        return viewCount;
    }

    public void setViewCount(int viewCount) {
        this.viewCount = viewCount;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(Instant createdAt) {
        this.createdAt = createdAt;
    }
}
