package com.vms.event.controller;

import com.vms.event.dto.ParticipationResponse;
import com.vms.event.service.ParticipationService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/participations")
public class ParticipationController {

    private final ParticipationService participationService;

    public ParticipationController(ParticipationService participationService) {
        this.participationService = participationService;
    }

    @PostMapping("/events/{eventId}/register")
    public ResponseEntity<ParticipationResponse> register(
            @PathVariable String eventId,
            @RequestHeader("X-User-Id") String userId,
            @RequestHeader(value = "X-User-Name", required = false) String userName,
            @RequestHeader(value = "X-User-Email", required = false) String userEmail,
            @RequestBody(required = false) Map<String, String> body) {
        String rolePreference = body != null ? body.get("rolePreference") : null;
        String notes = body != null ? body.get("notes") : null;
        return ResponseEntity.ok(participationService.register(eventId, userId, userName, userEmail, rolePreference, notes));
    }

    @PostMapping("/events/{eventId}/cancel")
    public ResponseEntity<Map<String, String>> cancel(
            @PathVariable String eventId,
            @RequestHeader("X-User-Id") String userId,
            @RequestBody(required = false) Map<String, String> body) {
        String reason = body != null ? body.get("reason") : null;
        return ResponseEntity.ok(participationService.cancel(eventId, userId, reason));
    }

    @GetMapping("/my")
    public ResponseEntity<List<ParticipationResponse>> myParticipations(
            @RequestHeader("X-User-Id") String userId) {
        return ResponseEntity.ok(participationService.getMyParticipations(userId));
    }

    @PatchMapping("/{participationId}")
    public ResponseEntity<ParticipationResponse> updateParticipation(
            @PathVariable String participationId,
            @RequestBody Map<String, String> body) {
        return ResponseEntity.ok(participationService.updateParticipation(
                participationId, body.get("status"), body.get("rolePlayed")));
    }

    @PatchMapping("/events/{eventId}/attendance/{volunteerId}")
    public ResponseEntity<ParticipationResponse> markAttendance(
            @PathVariable String eventId,
            @PathVariable String volunteerId,
            @RequestHeader(value = "X-User-Role", defaultValue = "") String callerRole) {
        if (!"ORGANIZER".equals(callerRole) && !"ADMIN".equals(callerRole)) {
            return ResponseEntity.status(403).build();
        }
        return ResponseEntity.ok(participationService.markAttended(eventId, volunteerId));
    }
}
