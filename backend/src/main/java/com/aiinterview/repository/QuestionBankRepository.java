package com.aiinterview.repository;

import com.aiinterview.model.QuestionBankItem;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface QuestionBankRepository extends MongoRepository<QuestionBankItem, String> {
    List<QuestionBankItem> findByCategoryIgnoreCase(String category);
    List<QuestionBankItem> findByDifficultyIgnoreCase(String difficulty);
    List<QuestionBankItem> findByCategoryIgnoreCaseAndDifficultyIgnoreCase(String category, String difficulty);
    List<QuestionBankItem> findByBookmarkedByContaining(String userId);
}
