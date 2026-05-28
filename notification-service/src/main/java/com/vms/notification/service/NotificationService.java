package com.vms.notification.service;

import com.vms.notification.dto.NotificationRequest;
import com.vms.notification.dto.NotificationResponse;
import com.vms.notification.model.Notification;
import com.vms.notification.repository.NotificationRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class NotificationService {

    private final NotificationRepository notificationRepository;

    public NotificationService(NotificationRepository notificationRepository) {
        this.notificationRepository = notificationRepository;
    }

    public NotificationResponse create(NotificationRequest request) {
        Notification n = new Notification();
        n.setRecipientId(request.getRecipientId());
        n.setType(request.getType());
        n.setSubject(request.getSubject());
        n.setMessage(request.getMessage());
        n.setEventId(request.getEventId());
        n.setParticipationId(request.getParticipationId());
        return toResponse(notificationRepository.save(n));
    }

    public List<NotificationResponse> getAll(String recipientId) {
        return notificationRepository.findByRecipientIdOrderByCreatedAtDesc(recipientId)
                .stream().map(this::toResponse).collect(Collectors.toList());
    }

    public List<NotificationResponse> getUnread(String recipientId) {
        return notificationRepository.findByRecipientIdAndStatusOrderByCreatedAtDesc(
                recipientId, Notification.NotificationStatus.UNREAD)
                .stream().map(this::toResponse).collect(Collectors.toList());
    }

    public NotificationResponse markRead(String id) {
        Notification n = notificationRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Notification not found"));
        n.setStatus(Notification.NotificationStatus.READ);
        return toResponse(notificationRepository.save(n));
    }

    private NotificationResponse toResponse(Notification n) {
        NotificationResponse r = new NotificationResponse();
        r.setId(n.getId());
        r.setRecipientId(n.getRecipientId());
        r.setType(n.getType());
        r.setSubject(n.getSubject());
        r.setMessage(n.getMessage());
        r.setEventId(n.getEventId());
        r.setParticipationId(n.getParticipationId());
        r.setStatus(n.getStatus().name());
        r.setRead(n.isRead());
        r.setCreatedAt(n.getCreatedAt());
        return r;
    }
}
