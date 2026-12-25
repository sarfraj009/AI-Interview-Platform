package com.aiinterview.repository;

import com.aiinterview.model.JobListing;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface JobListingRepository extends MongoRepository<JobListing, String> {
    List<JobListing> findByRecruiterIdOrderByCreatedAtDesc(String recruiterId);
    List<JobListing> findByStatusOrderByCreatedAtDesc(String status);
}
