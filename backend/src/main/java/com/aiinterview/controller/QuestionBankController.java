package com.aiinterview.controller;

import com.aiinterview.model.QuestionBankItem;
import com.aiinterview.model.User;
import com.aiinterview.repository.UserRepository;
import com.aiinterview.service.QuestionBankService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/questions")
public class QuestionBankController {

    private final QuestionBankService questionBankService;
    private final UserRepository userRepository;

    @Autowired
    public QuestionBankController(QuestionBankService questionBankService, UserRepository userRepository) {
        this.questionBankService = questionBankService;
        this.userRepository = userRepository;
    }

    @GetMapping("")
    public ResponseEntity<?> getQuestions(
            @RequestParam(value = "category", required = false, defaultValue = "ALL") String category,
            @RequestParam(value = "difficulty", required = false, defaultValue = "ALL") String difficulty,
            @RequestParam(value = "search", required = false) String search,
            @RequestParam(value = "bookmarkedOnly", required = false, defaultValue = "false") boolean bookmarkedOnly) {

        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        String userId = null;
        if (auth != null && auth.isAuthenticated() && !"anonymousUser".equals(auth.getName())) {
            User user = userRepository.findByEmail(auth.getName()).orElse(null);
            if (user != null) {
                userId = user.getId();
            }
        }

        List<QuestionBankItem> items = questionBankService.getQuestions(category, difficulty, search, userId, bookmarkedOnly);
        return ResponseEntity.ok(items);
    }

    @GetMapping("/random")
    public ResponseEntity<?> getRandomQuestion(
            @RequestParam(value = "category", required = false, defaultValue = "ALL") String category,
            @RequestParam(value = "difficulty", required = false, defaultValue = "ALL") String difficulty) {

        return questionBankService.getRandomQuestion(category, difficulty)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.noContent().build());
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getQuestionById(@PathVariable String id) {
        return questionBankService.getQuestionById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/{id}/bookmark")
    public ResponseEntity<?> toggleBookmark(@PathVariable String id) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User user = userRepository.findByEmail(auth.getName()).orElse(null);
        if (user == null) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", "Unauthorized access");
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(error);
        }

        QuestionBankItem updated = questionBankService.toggleBookmark(id, user.getId());
        return ResponseEntity.ok(updated);
    }

    @PostMapping("")
    public ResponseEntity<?> createQuestion(@RequestBody QuestionBankItem item) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User user = userRepository.findByEmail(auth.getName()).orElse(null);
        if (user == null || ("ROLE_CANDIDATE".equals(user.getRole().name()))) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", "Restricted to recruiters and admins");
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(error);
        }

        QuestionBankItem created = questionBankService.createQuestion(item);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }
}
