package com.vms.event.repository;

import com.vms.event.model.Feedback;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface FeedbackRepository extends JpaRepository<Feedback, String> {
    List<Feedback> findByEventId(String eventId);
    boolean existsByEventIdAndVolunteerId(String eventId, String volunteerId);
}
