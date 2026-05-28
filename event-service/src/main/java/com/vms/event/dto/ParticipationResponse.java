package com.vms.event.dto;

import java.time.LocalDateTime;

public class ParticipationResponse {
    private String id;
    private String eventId;
    private String eventTitle;
    private String volunteerId;
    private String volunteerName;
    private String volunteerEmail;
    private String status;
    private String rolePlayed;
    private String rolePreference;
    private String notes;
    private String cancelReason;
    private LocalDateTime registeredAt;
    private LocalDateTime cancelledAt;

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getEventId() { return eventId; }
    public void setEventId(String eventId) { this.eventId = eventId; }
    public String getEventTitle() { return eventTitle; }
    public void setEventTitle(String eventTitle) { this.eventTitle = eventTitle; }
    public String getVolunteerId() { return volunteerId; }
    public void setVolunteerId(String volunteerId) { this.volunteerId = volunteerId; }
    public String getVolunteerName() { return volunteerName; }
    public void setVolunteerName(String volunteerName) { this.volunteerName = volunteerName; }
    public String getVolunteerEmail() { return volunteerEmail; }
    public void setVolunteerEmail(String volunteerEmail) { this.volunteerEmail = volunteerEmail; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public String getRolePlayed() { return rolePlayed; }
    public void setRolePlayed(String rolePlayed) { this.rolePlayed = rolePlayed; }
    public String getRolePreference() { return rolePreference; }
    public void setRolePreference(String rolePreference) { this.rolePreference = rolePreference; }
    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }
    public String getCancelReason() { return cancelReason; }
    public void setCancelReason(String cancelReason) { this.cancelReason = cancelReason; }
    public LocalDateTime getRegisteredAt() { return registeredAt; }
    public void setRegisteredAt(LocalDateTime registeredAt) { this.registeredAt = registeredAt; }
    public LocalDateTime getCancelledAt() { return cancelledAt; }
    public void setCancelledAt(LocalDateTime cancelledAt) { this.cancelledAt = cancelledAt; }
}
