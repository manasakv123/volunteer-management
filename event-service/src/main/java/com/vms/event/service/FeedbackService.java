package com.vms.event.service;

import com.vms.event.dto.FeedbackRequest;
import com.vms.event.dto.FeedbackResponse;
import com.vms.event.model.Feedback;
import com.vms.event.repository.FeedbackRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class FeedbackService {

    private final FeedbackRepository feedbackRepository;

    public FeedbackService(FeedbackRepository feedbackRepository) {
        this.feedbackRepository = feedbackRepository;
    }

    public FeedbackResponse submit(String eventId, String volunteerId, String volunteerName,
                                    FeedbackRequest request) {
        if (feedbackRepository.existsByEventIdAndVolunteerId(eventId, volunteerId)) {
            throw new RuntimeException("You have already submitted feedback for this event");
        }
        if (request.getRating() < 1 || request.getRating() > 5) {
            throw new RuntimeException("Rating must be between 1 and 5");
        }
        Feedback f = new Feedback();
        f.setEventId(eventId);
        f.setVolunteerId(volunteerId);
        f.setVolunteerName(volunteerName);
        f.setRating(request.getRating());
        f.setComment(request.getComment());
        return toResponse(feedbackRepository.save(f));
    }

    public List<FeedbackResponse> getByEvent(String eventId) {
        return feedbackRepository.findByEventId(eventId)
                .stream().map(this::toResponse).collect(Collectors.toList());
    }

    private FeedbackResponse toResponse(Feedback f) {
        FeedbackResponse r = new FeedbackResponse();
        r.setId(f.getId());
        r.setEventId(f.getEventId());
        r.setVolunteerId(f.getVolunteerId());
        r.setVolunteerName(f.getVolunteerName());
        r.setRating(f.getRating());
        r.setComment(f.getComment());
        r.setCreatedAt(f.getCreatedAt());
        return r;
    }
}
