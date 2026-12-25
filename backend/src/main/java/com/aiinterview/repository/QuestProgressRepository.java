package com.aiinterview.repository;

import com.aiinterview.model.QuestProgress;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface QuestProgressRepository extends MongoRepository<QuestProgress, String> {
    Optional<QuestProgress> findByCandidateId(String candidateId);
}
