package com.vms.event.controller;

import com.vms.event.dto.FeedbackRequest;
import com.vms.event.dto.FeedbackResponse;
import com.vms.event.service.FeedbackService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/events/{eventId}/feedback")
public class FeedbackController {

    private final FeedbackService feedbackService;

    public FeedbackController(FeedbackService feedbackService) {
        this.feedbackService = feedbackService;
    }

    @PostMapping
    public ResponseEntity<FeedbackResponse> submit(
            @PathVariable String eventId,
            @RequestBody FeedbackRequest request,
            @RequestHeader("X-User-Id") String userId,
            @RequestHeader(value = "X-User-Name", required = false) String userName) {
        return ResponseEntity.ok(feedbackService.submit(eventId, userId, userName, request));
    }

    @GetMapping
    public ResponseEntity<List<FeedbackResponse>> getByEvent(@PathVariable String eventId) {
        return ResponseEntity.ok(feedbackService.getByEvent(eventId));
    }
}
