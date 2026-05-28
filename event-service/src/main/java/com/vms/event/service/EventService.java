package com.vms.event.service;

import com.vms.event.dto.EventRequest;
import com.vms.event.dto.EventResponse;
import com.vms.event.model.Event;
import com.vms.event.model.Participation;
import com.vms.event.repository.EventRepository;
import com.vms.event.repository.ParticipationRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class EventService {

    private static final Logger log = LoggerFactory.getLogger(EventService.class);

    private final EventRepository eventRepository;
    private final RestTemplate restTemplate;
    private final ParticipationRepository participationRepository;

    @Value("${notification.service.url:http://localhost:8083}")
    private String notificationServiceUrl;

    @Value("${user.service.url:http://localhost:8081}")
    private String userServiceUrl;

    public EventService(EventRepository eventRepository, RestTemplate restTemplate,
                        ParticipationRepository participationRepository) {
        this.eventRepository = eventRepository;
        this.restTemplate = restTemplate;
        this.participationRepository = participationRepository;
    }

    public EventResponse createEvent(EventRequest request, String organizerId) {
        Event event = new Event();
        event.setTitle(request.getTitle());
        event.setDescription(request.getDescription());
        event.setLocation(request.getLocation());
        event.setEventDate(request.getEventDate() != null ? request.getEventDate() : request.getStartTime());
        event.setStartTime(request.getStartTime());
        event.setEndTime(request.getEndTime());
        event.setRequiredVolunteers(request.getRequiredVolunteers());
        event.setOrganizerId(organizerId);
        if (request.getImageUrl() != null) event.setImageUrl(request.getImageUrl());
        if (request.getTags() != null) event.setTags(String.join(",", request.getTags()));
        if (request.getStatus() != null) {
            try { event.setStatus(Event.EventStatus.valueOf(request.getStatus())); }
            catch (IllegalArgumentException ignored) {}
        }
        Event saved = eventRepository.save(event);
        notifyAllVolunteers(saved);
        return toResponse(saved);
    }

    private void notifyAllVolunteers(Event event) {
        try {
            // Fetch all volunteer IDs from user-service
            ResponseEntity<List<String>> response = restTemplate.exchange(
                    userServiceUrl + "/api/users/volunteers",
                    HttpMethod.GET, null,
                    new ParameterizedTypeReference<List<String>>() {});

            List<String> volunteerIds = response.getBody();
            if (volunteerIds == null || volunteerIds.isEmpty()) return;

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);

            for (String volunteerId : volunteerIds) {
                Map<String, String> notif = new HashMap<>();
                notif.put("recipientId", volunteerId);
                notif.put("type", "NEW_EVENT");
                notif.put("subject", "New Event: " + event.getTitle());
                notif.put("message", "A new event has been created: \"" + event.getTitle() +
                        "\" at " + event.getLocation() + ". Join now!");
                notif.put("eventId", event.getId());

                restTemplate.postForObject(
                        notificationServiceUrl + "/api/notifications",
                        new HttpEntity<>(notif, headers),
                        Object.class);
            }
            log.info("Sent new-event notifications to {} volunteers", volunteerIds.size());
        } catch (Exception e) {
            log.warn("Failed to send new-event notifications: {}", e.getMessage());
        }
    }

    public List<EventResponse> getAllEvents() {
        return eventRepository.findAll().stream().map(this::toResponse).collect(Collectors.toList());
    }

    public List<EventResponse> searchEvents(String q, String status, String tags, Boolean availableOnly) {
        return eventRepository.findAll().stream()
            .filter(e -> q == null || e.getTitle().toLowerCase().contains(q.toLowerCase())
                    || (e.getDescription() != null && e.getDescription().toLowerCase().contains(q.toLowerCase())))
            .filter(e -> status == null || e.getStatus().name().equalsIgnoreCase(status))
            .filter(e -> tags == null || (e.getTags() != null && containsAnyTag(e.getTags(), tags)))
            .filter(e -> availableOnly == null || !availableOnly || e.getRegisteredVolunteers() < e.getRequiredVolunteers())
            .map(this::toResponse)
            .collect(Collectors.toList());
    }

    private boolean containsAnyTag(String eventTags, String filterTags) {
        String[] filter = filterTags.split(",");
        for (String t : filter) {
            if (eventTags.toLowerCase().contains(t.trim().toLowerCase())) return true;
        }
        return false;
    }

    public EventResponse getEventById(String id) {
        return toResponse(eventRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Event not found")));
    }

    public EventResponse updateEvent(String id, EventRequest request, String userId) {
        Event event = eventRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Event not found"));
        if (request.getTitle() != null) event.setTitle(request.getTitle());
        if (request.getDescription() != null) event.setDescription(request.getDescription());
        if (request.getLocation() != null) event.setLocation(request.getLocation());
        if (request.getEventDate() != null) event.setEventDate(request.getEventDate());
        if (request.getStartTime() != null) event.setStartTime(request.getStartTime());
        if (request.getEndTime() != null) event.setEndTime(request.getEndTime());
        if (request.getRequiredVolunteers() > 0) event.setRequiredVolunteers(request.getRequiredVolunteers());
        if (request.getImageUrl() != null) event.setImageUrl(request.getImageUrl());
        if (request.getTags() != null) event.setTags(String.join(",", request.getTags()));
        if (request.getStatus() != null) {
            try { event.setStatus(Event.EventStatus.valueOf(request.getStatus())); }
            catch (IllegalArgumentException ignored) {}
        }
        return toResponse(eventRepository.save(event));
    }

    public void deleteEvent(String id) {
        eventRepository.deleteById(id);
    }

    /** Close registration — sets status to ONGOING so no new sign-ups are accepted */
    public EventResponse closeRegistration(String id) {
        Event event = eventRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Event not found"));
        event.setStatus(Event.EventStatus.ONGOING);
        return toResponse(eventRepository.save(event));
    }

    /** Permanently cancel: mark CANCELLED, delete all participations, then delete event */
    public void cancelAndDeleteEvent(String id) {
        Event event = eventRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Event not found"));
        // notify registered participants
        List<Participation> parts = participationRepository.findByEventId(id);
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        for (Participation p : parts) {
            try {
                Map<String, String> notif = new HashMap<>();
                notif.put("recipientId", p.getVolunteerId());
                notif.put("type", "EVENT_CANCELLED");
                notif.put("subject", "Event Cancelled: " + event.getTitle());
                notif.put("message", "The event \"" + event.getTitle() + "\" has been cancelled by the organizer.");
                notif.put("eventId", id);
                restTemplate.postForObject(notificationServiceUrl + "/api/notifications",
                        new HttpEntity<>(notif, headers), Object.class);
            } catch (Exception ignored) {}
        }
        participationRepository.deleteAll(parts);
        eventRepository.deleteById(id);
    }

    public List<Participation> getParticipants(String eventId) {
        return participationRepository.findByEventId(eventId);
    }

    public Event findById(String id) {
        return eventRepository.findById(id).orElseThrow(() -> new RuntimeException("Event not found"));
    }

    public void save(Event event) {
        eventRepository.save(event);
    }

    private EventResponse toResponse(Event e) {
        EventResponse r = new EventResponse();
        r.setId(e.getId());
        r.setTitle(e.getTitle());
        r.setDescription(e.getDescription());
        r.setLocation(e.getLocation());
        r.setEventDate(e.getEventDate());
        r.setStartTime(e.getStartTime());
        r.setEndTime(e.getEndTime());
        r.setRequiredVolunteers(e.getRequiredVolunteers());
        r.setRegisteredVolunteers(e.getRegisteredVolunteers());
        r.setOrganizerId(e.getOrganizerId());
        r.setStatus(e.getStatus().name());
        r.setImageUrl(e.getImageUrl());
        if (e.getTags() != null && !e.getTags().isEmpty()) {
            r.setTags(java.util.Arrays.asList(e.getTags().split(",")));
        }
        r.setCreatedAt(e.getCreatedAt());
        r.setUpdatedAt(e.getUpdatedAt());
        return r;
    }
}
