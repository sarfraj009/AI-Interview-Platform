package com.aiinterview.service;

import com.aiinterview.model.JobListing;
import com.aiinterview.model.RecruiterInvitation;
import com.aiinterview.model.User;
import com.aiinterview.repository.InterviewSessionRepository;
import com.aiinterview.repository.JobListingRepository;
import com.aiinterview.repository.RecruiterInvitationRepository;
import com.aiinterview.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.*;

@Service
public class RecruiterService {

    private static final Logger log = LoggerFactory.getLogger(RecruiterService.class);

    private final JobListingRepository jobListingRepository;
    private final RecruiterInvitationRepository invitationRepository;
    private final InterviewSessionRepository sessionRepository;
    private final UserRepository userRepository;

    @Autowired
    public RecruiterService(JobListingRepository jobListingRepository,
                            RecruiterInvitationRepository invitationRepository,
                            InterviewSessionRepository sessionRepository,
                            UserRepository userRepository) {
        this.jobListingRepository = jobListingRepository;
        this.invitationRepository = invitationRepository;
        this.sessionRepository = sessionRepository;
        this.userRepository = userRepository;
    }

    public JobListing createJobListing(User recruiter, JobListing job) {
        job.setRecruiterId(recruiter.getId());
        job.setRecruiterName(recruiter.getName());
        job.setStatus("OPEN");
        job.setCreatedAt(Instant.now());
        job.setUpdatedAt(Instant.now());
        return jobListingRepository.save(job);
    }

    public List<JobListing> getJobListingsByRecruiter(String recruiterId) {
        return jobListingRepository.findByRecruiterIdOrderByCreatedAtDesc(recruiterId);
    }

    public List<JobListing> getOpenJobListings() {
        return jobListingRepository.findByStatusOrderByCreatedAtDesc("OPEN");
    }

    public Optional<JobListing> getJobListingById(String id) {
        return jobListingRepository.findById(id);
    }

    public JobListing closeJobListing(String jobId, String recruiterId) {
        JobListing job = jobListingRepository.findById(jobId)
                .orElseThrow(() -> new IllegalArgumentException("Job listing not found"));
        if (!job.getRecruiterId().equals(recruiterId)) {
            throw new SecurityException("Unauthorized to modify this job listing");
        }
        job.setStatus("CLOSED");
        job.setUpdatedAt(Instant.now());
        return jobListingRepository.save(job);
    }

    public RecruiterInvitation inviteCandidate(User recruiter, String candidateEmail, String candidateName, String jobId, String jobTitle, String interviewType, String difficulty, int durationMinutes) {
        RecruiterInvitation inv = new RecruiterInvitation();
        inv.setRecruiterId(recruiter.getId());
        inv.setRecruiterName(recruiter.getName());
        inv.setCandidateEmail(candidateEmail);
        inv.setCandidateName(candidateName);
        inv.setJobId(jobId);
        inv.setJobTitle(jobTitle);
        inv.setInterviewType(interviewType != null ? interviewType : "TECHNICAL");
        inv.setDifficulty(difficulty != null ? difficulty : "MEDIUM");
        inv.setDurationMinutes(durationMinutes > 0 ? durationMinutes : 15);
        inv.setInviteToken(UUID.randomUUID().toString());
        inv.setStatus("INVITED");
        inv.setCreatedAt(Instant.now());
        inv.setUpdatedAt(Instant.now());

        // Check if candidate already has an account
        userRepository.findByEmail(candidateEmail).ifPresent(u -> inv.setCandidateId(u.getId()));

        if (jobId != null) {
            jobListingRepository.findById(jobId).ifPresent(j -> {
                j.setApplicantsCount(j.getApplicantsCount() + 1);
                jobListingRepository.save(j);
            });
        }

        return invitationRepository.save(inv);
    }

    public List<RecruiterInvitation> getInvitationsByRecruiter(String recruiterId) {
        return invitationRepository.findByRecruiterIdOrderByCreatedAtDesc(recruiterId);
    }

    public List<RecruiterInvitation> getInvitationsForCandidate(String email, String candidateId) {
        List<RecruiterInvitation> list = new ArrayList<>(invitationRepository.findByCandidateEmailOrderByCreatedAtDesc(email));
        if (candidateId != null) {
            List<RecruiterInvitation> byId = invitationRepository.findByCandidateIdOrderByCreatedAtDesc(candidateId);
            for (RecruiterInvitation inv : byId) {
                if (list.stream().noneMatch(existing -> existing.getId().equals(inv.getId()))) {
                    list.add(inv);
                }
            }
        }
        return list;
    }

    public RecruiterInvitation updateCandidateStatus(String invitationId, String recruiterId, String status, String notes) {
        RecruiterInvitation inv = invitationRepository.findById(invitationId)
                .orElseThrow(() -> new IllegalArgumentException("Invitation record not found"));

        if (!inv.getRecruiterId().equals(recruiterId)) {
            throw new SecurityException("Unauthorized: You do not manage this candidate invitation");
        }

        inv.setStatus(status.toUpperCase());
        if (notes != null) {
            inv.setRecruiterNotes(notes);
        }
        inv.setUpdatedAt(Instant.now());
        return invitationRepository.save(inv);
    }
}
