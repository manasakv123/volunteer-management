package com.vms.event.service;

import com.vms.event.dto.ParticipationResponse;
import com.vms.event.model.Event;
import com.vms.event.model.Participation;
import com.vms.event.repository.ParticipationRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class ParticipationService {

    private final ParticipationRepository participationRepository;
    private final EventService eventService;
    private final RestTemplate restTemplate;

    @Value("${notification.service.url}")
    private String notificationServiceUrl;

    public ParticipationService(ParticipationRepository participationRepository,
                                 EventService eventService,
                                 RestTemplate restTemplate) {
        this.participationRepository = participationRepository;
        this.eventService = eventService;
        this.restTemplate = restTemplate;
    }

    public ParticipationResponse register(String eventId, String volunteerId,
                                           String volunteerName, String volunteerEmail) {
        return register(eventId, volunteerId, volunteerName, volunteerEmail, null, null);
    }

    public ParticipationResponse register(String eventId, String volunteerId,
                                           String volunteerName, String volunteerEmail,
                                           String rolePreference, String notes) {
        Event event = eventService.findById(eventId);

        if (participationRepository.existsByEventIdAndVolunteerIdAndStatus(
                eventId, volunteerId, Participation.ParticipationStatus.REGISTERED)) {
            throw new RuntimeException("Already registered for this event");
        }

        if (event.getRegisteredVolunteers() >= event.getRequiredVolunteers()) {
            throw new RuntimeException("Event has reached maximum volunteers");
        }

        Participation p = new Participation();
        p.setEventId(eventId);
        p.setVolunteerId(volunteerId);
        p.setVolunteerName(volunteerName);
        p.setVolunteerEmail(volunteerEmail);
        p.setStatus(Participation.ParticipationStatus.REGISTERED);
        if (rolePreference != null) p.setRolePreference(rolePreference);
        if (notes != null) p.setNotes(notes);

        Participation saved = participationRepository.save(p);

        event.setRegisteredVolunteers(event.getRegisteredVolunteers() + 1);
        eventService.save(event);

        sendRegistrationNotification(event, volunteerName, saved.getId());

        return toResponse(saved, event.getTitle());
    }

    public Map<String, String> cancel(String eventId, String volunteerId) {
        return cancel(eventId, volunteerId, null);
    }

    public Map<String, String> cancel(String eventId, String volunteerId, String reason) {
        Participation p = participationRepository.findByEventIdAndVolunteerId(eventId, volunteerId)
                .orElseThrow(() -> new RuntimeException("Participation not found"));

        if (p.getStatus() == Participation.ParticipationStatus.CANCELLED) {
            throw new RuntimeException("Already cancelled");
        }

        p.setStatus(Participation.ParticipationStatus.CANCELLED);
        p.setCancelledAt(LocalDateTime.now());
        if (reason != null) p.setCancelReason(reason);
        participationRepository.save(p);

        Event event = eventService.findById(eventId);
        if (event.getRegisteredVolunteers() > 0) {
            event.setRegisteredVolunteers(event.getRegisteredVolunteers() - 1);
            eventService.save(event);
        }

        sendCancellationNotification(event, volunteerId, volunteerEmail(p));

        return Map.of("message", "Participation cancelled successfully");
    }

    public ParticipationResponse updateParticipation(String participationId, String status, String rolePlayed) {
        Participation p = participationRepository.findById(participationId)
                .orElseThrow(() -> new RuntimeException("Participation not found"));
        if (status != null) {
            try { p.setStatus(Participation.ParticipationStatus.valueOf(status.toUpperCase())); }
            catch (IllegalArgumentException ignored) {}
        }
        if (rolePlayed != null) p.setRolePlayed(rolePlayed);
        Participation saved = participationRepository.save(p);
        String title = "";
        try { title = eventService.findById(saved.getEventId()).getTitle(); } catch (Exception ignored) {}
        return toResponse(saved, title);
    }

    public ParticipationResponse markAttended(String eventId, String volunteerId) {
        Participation p = participationRepository.findByEventIdAndVolunteerId(eventId, volunteerId)
                .orElseThrow(() -> new RuntimeException("Participation not found"));
        p.setStatus(Participation.ParticipationStatus.ATTENDED);
        Participation saved = participationRepository.save(p);
        String title = "";
        try { title = eventService.findById(eventId).getTitle(); } catch (Exception ignored) {}
        return toResponse(saved, title);
    }

    public List<ParticipationResponse> getMyParticipations(String volunteerId) {
        return participationRepository.findByVolunteerId(volunteerId).stream()
                .map(p -> {
                    String title = "";
                    try { title = eventService.findById(p.getEventId()).getTitle(); }
                    catch (Exception ignored) {}
                    return toResponse(p, title);
                }).collect(Collectors.toList());
    }

    private void sendRegistrationNotification(Event event, String volunteerName, String participationId) {
        try {
            Map<String, String> payload = Map.of(
                    "recipientId", event.getOrganizerId(),
                    "type", "REGISTRATION",
                    "subject", "New Volunteer: " + event.getTitle(),
                    "message", (volunteerName != null ? volunteerName : "A volunteer") +
                            " has registered for \"" + event.getTitle() + "\".",
                    "eventId", event.getId(),
                    "participationId", participationId != null ? participationId : ""
            );
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            restTemplate.postForEntity(notificationServiceUrl + "/api/notifications",
                    new HttpEntity<>(payload, headers), String.class);
        } catch (Exception ignored) {}
    }

    private void sendCancellationNotification(Event event, String volunteerId, String email) {
        try {
            Map<String, String> payload = Map.of(
                    "recipientId", event.getOrganizerId(),
                    "type", "CANCELLATION",
                    "subject", "Volunteer Cancelled: " + event.getTitle(),
                    "message", "A volunteer has cancelled their participation in " + event.getTitle(),
                    "eventId", event.getId()
            );
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            restTemplate.postForEntity(notificationServiceUrl + "/api/notifications",
                    new HttpEntity<>(payload, headers), String.class);
        } catch (Exception ignored) {}
    }

    private String volunteerEmail(Participation p) {
        return p.getVolunteerEmail() != null ? p.getVolunteerEmail() : "";
    }

    private ParticipationResponse toResponse(Participation p, String eventTitle) {
        ParticipationResponse r = new ParticipationResponse();
        r.setId(p.getId());
        r.setEventId(p.getEventId());
        r.setEventTitle(eventTitle);
        r.setVolunteerId(p.getVolunteerId());
        r.setVolunteerName(p.getVolunteerName());
        r.setVolunteerEmail(p.getVolunteerEmail());
        r.setStatus(p.getStatus().name());
        r.setRolePlayed(p.getRolePlayed());
        r.setRolePreference(p.getRolePreference());
        r.setNotes(p.getNotes());
        r.setCancelReason(p.getCancelReason());
        r.setRegisteredAt(p.getRegisteredAt());
        r.setCancelledAt(p.getCancelledAt());
        return r;
    }
}
