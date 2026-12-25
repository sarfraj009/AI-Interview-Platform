package com.aiinterview.repository;

import com.aiinterview.model.InterviewSession;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

/**
 * MongoDB Data Repository to access InterviewSession documents.
 */
@Repository
public interface InterviewSessionRepository extends MongoRepository<InterviewSession, String> {
    List<InterviewSession> findByCandidateId(String candidateId);
}
