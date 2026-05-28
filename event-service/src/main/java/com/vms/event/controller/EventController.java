package com.vms.event.controller;

import com.vms.event.dto.EventRequest;
import com.vms.event.dto.EventResponse;
import com.vms.event.dto.ParticipationResponse;
import com.vms.event.model.Participation;
import com.vms.event.service.EventService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/events")
public class EventController {

    private final EventService eventService;

    public EventController(EventService eventService) {
        this.eventService = eventService;
    }

    @PostMapping
    public ResponseEntity<EventResponse> create(@RequestBody EventRequest request,
                                                 @RequestHeader("X-User-Id") String userId) {
        return ResponseEntity.ok(eventService.createEvent(request, userId));
    }

    @GetMapping
    public ResponseEntity<List<EventResponse>> getAll(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String tags,
            @RequestParam(required = false) Boolean availableOnly) {
        if (q != null || status != null || tags != null || availableOnly != null) {
            return ResponseEntity.ok(eventService.searchEvents(q, status, tags, availableOnly));
        }
        return ResponseEntity.ok(eventService.getAllEvents());
    }

    @GetMapping("/{id}")
    public ResponseEntity<EventResponse> getById(@PathVariable String id) {
        return ResponseEntity.ok(eventService.getEventById(id));
    }

    @PutMapping("/{id}")
    public ResponseEntity<EventResponse> update(@PathVariable String id,
                                                 @RequestBody EventRequest request,
                                                 @RequestHeader("X-User-Id") String userId) {
        return ResponseEntity.ok(eventService.updateEvent(id, request, userId));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable String id) {
        eventService.deleteEvent(id);
        return ResponseEntity.noContent().build();
    }

    /** Organizer: mark event as completed */
    @PatchMapping("/{id}/complete")
    public ResponseEntity<EventResponse> markComplete(@PathVariable String id) {
        EventRequest req = new EventRequest();
        req.setStatus("COMPLETED");
        return ResponseEntity.ok(eventService.updateEvent(id, req, null));
    }

    /** Organizer: close registration (sets status to ONGOING) */
    @PatchMapping("/{id}/close-registration")
    public ResponseEntity<EventResponse> closeRegistration(@PathVariable String id) {
        return ResponseEntity.ok(eventService.closeRegistration(id));
    }

    /** Organizer: participation report for a completed event */
    @GetMapping("/{id}/report")
    public ResponseEntity<Map<String, Object>> getReport(@PathVariable String id) {
        EventResponse event = eventService.getEventById(id);
        List<Participation> parts = eventService.getParticipants(id);
        List<Map<String, Object>> participants = parts.stream()
            .map(p -> Map.<String, Object>of(
                "name",  p.getVolunteerName()  != null ? p.getVolunteerName()  : "",
                "email", p.getVolunteerEmail() != null ? p.getVolunteerEmail() : "",
                "status", p.getStatus().name(),
                "registeredAt", p.getRegisteredAt() != null ? p.getRegisteredAt().toString() : ""
            ))
            .collect(Collectors.toList());

        long registered = parts.stream().filter(p -> p.getStatus() == Participation.ParticipationStatus.REGISTERED).count();
        long cancelled  = parts.stream().filter(p -> p.getStatus() == Participation.ParticipationStatus.CANCELLED).count();

        return ResponseEntity.ok(Map.of(
            "eventId",            event.getId(),
            "title",              event.getTitle(),
            "location",           event.getLocation() != null ? event.getLocation() : "",
            "eventDate",          event.getEventDate() != null ? event.getEventDate().toString() : "",
            "status",             event.getStatus(),
            "requiredVolunteers", event.getRequiredVolunteers(),
            "registeredCount",    registered,
            "cancelledCount",     cancelled,
            "fillRate",           event.getRequiredVolunteers() > 0
                                    ? Math.round((registered * 100.0) / event.getRequiredVolunteers()) + "%"
                                    : "N/A",
            "participants",       participants
        ));
    }

    /** Permanently cancel event: notifies participants, deletes participations, deletes event */
    @DeleteMapping("/{id}/cancel")
    public ResponseEntity<Map<String, String>> cancelAndDelete(@PathVariable String id) {
        eventService.cancelAndDeleteEvent(id);
        return ResponseEntity.ok(Map.of("message", "Event permanently cancelled and deleted"));
    }

    /** Admin: get all participants for an event */
    @GetMapping("/{id}/participants")
    public ResponseEntity<List<Map<String, Object>>> getParticipants(@PathVariable String id) {
        List<Participation> parts = eventService.getParticipants(id);
        List<Map<String, Object>> result = parts.stream()
            .filter(p -> p.getStatus() != Participation.ParticipationStatus.CANCELLED)
            .map(p -> Map.<String, Object>of(
                "volunteerId", p.getVolunteerId(),
                "volunteerName", p.getVolunteerName() != null ? p.getVolunteerName() : "",
                "volunteerEmail", p.getVolunteerEmail() != null ? p.getVolunteerEmail() : "",
                "status", p.getStatus().name(),
                "registeredAt", p.getRegisteredAt() != null ? p.getRegisteredAt().toString() : ""
            ))
            .collect(Collectors.toList());
        return ResponseEntity.ok(result);
    }
}
