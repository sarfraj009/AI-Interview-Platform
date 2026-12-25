package com.aiinterview.repository;

import com.aiinterview.model.LearningRoadmap;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface LearningRoadmapRepository extends MongoRepository<LearningRoadmap, String> {
    List<LearningRoadmap> findByCandidateIdOrderByCreatedAtDesc(String candidateId);
    Optional<LearningRoadmap> findFirstByCandidateIdOrderByCreatedAtDesc(String candidateId);
}
