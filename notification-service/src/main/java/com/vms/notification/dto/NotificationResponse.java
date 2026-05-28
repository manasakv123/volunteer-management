package com.vms.notification.dto;

import java.time.LocalDateTime;
import java.util.Map;

public class NotificationResponse {
    private String id;
    private String recipientId;
    private String type;
    private String subject;
    private String message;
    private String eventId;
    private String participationId;
    private String status;
    private boolean read;
    private LocalDateTime createdAt;

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getRecipientId() { return recipientId; }
    public void setRecipientId(String recipientId) { this.recipientId = recipientId; }
    public String getType() { return type; }
    public void setType(String type) { this.type = type; }
    public String getSubject() { return subject; }
    public void setSubject(String subject) { this.subject = subject; }
    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }
    public String getEventId() { return eventId; }
    public void setEventId(String eventId) { this.eventId = eventId; }
    public String getParticipationId() { return participationId; }
    public void setParticipationId(String participationId) { this.participationId = participationId; }
    public Map<String, String> getResource() {
        if (eventId == null && participationId == null) return null;
        java.util.Map<String, String> r = new java.util.HashMap<>();
        if (eventId != null) r.put("eventId", eventId);
        if (participationId != null) r.put("participationId", participationId);
        return r;
    }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public boolean isRead() { return read; }
    public void setRead(boolean read) { this.read = read; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
