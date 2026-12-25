package com.aiinterview.repository;

import com.aiinterview.model.RecruiterInvitation;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface RecruiterInvitationRepository extends MongoRepository<RecruiterInvitation, String> {
    List<RecruiterInvitation> findByRecruiterIdOrderByCreatedAtDesc(String recruiterId);
    List<RecruiterInvitation> findByCandidateEmailOrderByCreatedAtDesc(String candidateEmail);
    List<RecruiterInvitation> findByCandidateIdOrderByCreatedAtDesc(String candidateId);
    Optional<RecruiterInvitation> findByInviteToken(String inviteToken);
    List<RecruiterInvitation> findByJobIdOrderByCreatedAtDesc(String jobId);
}
