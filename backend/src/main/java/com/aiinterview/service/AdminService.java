package com.aiinterview.service;

import com.aiinterview.model.Role;
import com.aiinterview.model.User;
import com.aiinterview.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class AdminService {

    private final UserRepository userRepository;
    private final InterviewSessionRepository interviewSessionRepository;
    private final CodingSubmissionRepository codingSubmissionRepository;
    private final QuestionBankRepository questionBankRepository;
    private final ResumeAnalysisRepository resumeAnalysisRepository;
    private final JobListingRepository jobListingRepository;

    @Autowired
    public AdminService(UserRepository userRepository,
                        InterviewSessionRepository interviewSessionRepository,
                        CodingSubmissionRepository codingSubmissionRepository,
                        QuestionBankRepository questionBankRepository,
                        ResumeAnalysisRepository resumeAnalysisRepository,
                        JobListingRepository jobListingRepository) {
        this.userRepository = userRepository;
        this.interviewSessionRepository = interviewSessionRepository;
        this.codingSubmissionRepository = codingSubmissionRepository;
        this.questionBankRepository = questionBankRepository;
        this.resumeAnalysisRepository = resumeAnalysisRepository;
        this.jobListingRepository = jobListingRepository;
    }

    public List<User> getAllUsers() {
        List<User> users = userRepository.findAll();
        // Hide password hashes for safety
        users.forEach(u -> u.setPassword("[PROTECTED]"));
        return users;
    }

    public User updateUserRole(String userId, Role newRole) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
        user.setRole(newRole);
        User saved = userRepository.save(user);
        saved.setPassword("[PROTECTED]");
        return saved;
    }

    public void deleteUser(String userId) {
        userRepository.deleteById(userId);
    }

    public Map<String, Object> getSystemStatistics() {
        Map<String, Object> stats = new HashMap<>();

        long totalUsers = userRepository.count();
        long totalInterviews = interviewSessionRepository.count();
        long totalSubmissions = codingSubmissionRepository.count();
        long totalQuestions = questionBankRepository.count();
        long totalResumes = resumeAnalysisRepository.count();
        long totalJobs = jobListingRepository.count();

        stats.put("totalUsers", totalUsers);
        stats.put("totalInterviews", totalInterviews);
        stats.put("totalCodingSubmissions", totalSubmissions);
        stats.put("totalQuestionBankItems", totalQuestions);
        stats.put("totalResumesAnalyzed", totalResumes);
        stats.put("totalJobListings", totalJobs);
        stats.put("systemStatus", "OPERATIONAL");
        stats.put("databaseConnected", true);

        return stats;
    }
}
