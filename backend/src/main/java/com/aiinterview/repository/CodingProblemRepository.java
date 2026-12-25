package com.aiinterview.repository;

import com.aiinterview.model.CodingProblem;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CodingProblemRepository extends MongoRepository<CodingProblem, String> {
    Optional<CodingProblem> findBySlug(String slug);
    List<CodingProblem> findByCategoryIgnoreCase(String category);
    List<CodingProblem> findByDifficultyIgnoreCase(String difficulty);
}
