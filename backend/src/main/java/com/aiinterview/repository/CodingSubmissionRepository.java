package com.aiinterview.repository;

import com.aiinterview.model.CodingSubmission;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CodingSubmissionRepository extends MongoRepository<CodingSubmission, String> {
    List<CodingSubmission> findByCandidateIdOrderByCreatedAtDesc(String candidateId);
    List<CodingSubmission> findByProblemIdOrderByCreatedAtDesc(String problemId);
    List<CodingSubmission> findByCandidateIdAndProblemIdOrderByCreatedAtDesc(String candidateId, String problemId);
}
