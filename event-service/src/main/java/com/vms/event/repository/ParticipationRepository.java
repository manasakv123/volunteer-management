package com.vms.event.repository;

import com.vms.event.model.Participation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ParticipationRepository extends JpaRepository<Participation, String> {
    Optional<Participation> findByEventIdAndVolunteerId(String eventId, String volunteerId);
    List<Participation> findByVolunteerId(String volunteerId);
    List<Participation> findByEventId(String eventId);
    boolean existsByEventIdAndVolunteerIdAndStatus(String eventId, String volunteerId, Participation.ParticipationStatus status);
}
