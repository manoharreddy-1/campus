package com.campusconnect.service;

import com.campusconnect.dto.EventCategoryDto;
import com.campusconnect.dto.EventDto;
import com.campusconnect.dto.FeedbackRequest;
import com.campusconnect.dto.RegistrationDto;
import com.campusconnect.entity.*;
import com.campusconnect.exception.BadRequestException;
import com.campusconnect.exception.ResourceNotFoundException;
import com.campusconnect.mapper.DtoMapper;
import com.campusconnect.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class EventService {
    private final EventRepository eventRepository;
    private final EventCategoryRepository eventCategoryRepository;
    private final ClubRepository clubRepository;
    private final EventRegistrationRepository eventRegistrationRepository;
    private final EventBookmarkRepository eventBookmarkRepository;
    private final UserRepository userRepository;
    private final ClubMemberRepository clubMemberRepository;
    private final NotificationService notificationService;

    @Transactional
    public EventDto createEvent(EventDto dto, User currentUser) {
        Club club = clubRepository.findById(dto.getConductingClubId())
                .orElseThrow(() -> new ResourceNotFoundException("Conducting club not found"));
        
        EventCategory category = null;
        if (dto.getCategoryId() != null) {
            category = eventCategoryRepository.findById(dto.getCategoryId())
                    .orElseThrow(() -> new ResourceNotFoundException("Event category not found"));
        }

        Event event = new Event();
        event.setName(dto.getName());
        event.setDescription(dto.getDescription());
        event.setBannerUrl(dto.getBannerUrl() != null && !dto.getBannerUrl().isEmpty() ? dto.getBannerUrl() : "https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=800&q=80");
        event.setDate(dto.getDate());
        event.setTime(dto.getTime());
        event.setVenue(dto.getVenue());
        event.setCategory(category);
        event.setRegistrationDeadline(dto.getRegistrationDeadline());
        event.setRegistrationLink(dto.getRegistrationLink());
        event.setMaxParticipants(dto.getMaxParticipants());
        event.setConductingClub(club);
        event.setCreatedBy(currentUser);

        Event savedEvent = eventRepository.save(event);

        // Notify all users about the new event
        List<User> allUsers = userRepository.findAll();
        for (User user : allUsers) {
            notificationService.createNotification(
                user,
                "New Event Added: " + savedEvent.getName(),
                "The " + club.getName() + " has scheduled a new event: " + savedEvent.getName() + " on " + savedEvent.getDate() + ".",
                "EVENT_ADDED"
            );
        }

        return DtoMapper.toEventDto(savedEvent, 0, false, false, null, null);
    }

    @Transactional
    public EventDto updateEvent(Long id, EventDto dto) {
        Event event = eventRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Event not found with id: " + id));

        Club club = clubRepository.findById(dto.getConductingClubId())
                .orElseThrow(() -> new ResourceNotFoundException("Conducting club not found"));
        
        EventCategory category = null;
        if (dto.getCategoryId() != null) {
            category = eventCategoryRepository.findById(dto.getCategoryId())
                    .orElseThrow(() -> new ResourceNotFoundException("Event category not found"));
        }

        event.setName(dto.getName());
        event.setDescription(dto.getDescription());
        event.setBannerUrl(dto.getBannerUrl());
        event.setDate(dto.getDate());
        event.setTime(dto.getTime());
        event.setVenue(dto.getVenue());
        event.setCategory(category);
        event.setRegistrationDeadline(dto.getRegistrationDeadline());
        event.setRegistrationLink(dto.getRegistrationLink());
        event.setMaxParticipants(dto.getMaxParticipants());
        event.setConductingClub(club);

        Event saved = eventRepository.save(event);
        long regCount = eventRegistrationRepository.countByEventId(id);
        
        return DtoMapper.toEventDto(saved, regCount, false, false, null, null);
    }

    @Transactional
    public void deleteEvent(Long id) {
        if (!eventRepository.existsById(id)) {
            throw new ResourceNotFoundException("Event not found with id: " + id);
        }
        eventRepository.deleteById(id);
    }

    public List<EventDto> getAllEvents(User currentUser) {
        return eventRepository.findAll().stream().map(event -> {
            long count = eventRegistrationRepository.countByEventId(event.getId());
            boolean bookmarked = false;
            boolean registered = false;
            String attStatus = null;
            String qrData = null;
            
            if (currentUser != null) {
                bookmarked = eventBookmarkRepository.existsByEventIdAndUserId(event.getId(), currentUser.getId());
                var regOpt = eventRegistrationRepository.findByEventIdAndUserId(event.getId(), currentUser.getId());
                if (regOpt.isPresent()) {
                    registered = true;
                    attStatus = regOpt.get().getAttendanceStatus();
                    qrData = regOpt.get().getQrCodeData();
                }
            }
            return DtoMapper.toEventDto(event, count, bookmarked, registered, attStatus, qrData);
        }).collect(Collectors.toList());
    }

    public EventDto getEventById(Long id, User currentUser) {
        Event event = eventRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Event not found with id: " + id));
        long count = eventRegistrationRepository.countByEventId(id);
        boolean bookmarked = false;
        boolean registered = false;
        String attStatus = null;
        String qrData = null;
        
        if (currentUser != null) {
            bookmarked = eventBookmarkRepository.existsByEventIdAndUserId(event.getId(), currentUser.getId());
            var regOpt = eventRegistrationRepository.findByEventIdAndUserId(event.getId(), currentUser.getId());
            if (regOpt.isPresent()) {
                registered = true;
                attStatus = regOpt.get().getAttendanceStatus();
                qrData = regOpt.get().getQrCodeData();
            }
        }
        return DtoMapper.toEventDto(event, count, bookmarked, registered, attStatus, qrData);
    }

    @Transactional
    public EventDto registerForEvent(Long eventId, User currentUser) {
        Event event = eventRepository.findById(eventId)
                .orElseThrow(() -> new ResourceNotFoundException("Event not found with id: " + eventId));
        
        if (eventRegistrationRepository.existsByEventIdAndUserId(eventId, currentUser.getId())) {
            throw new BadRequestException("You are already registered for this event");
        }

        if (event.getRegistrationDeadline().isBefore(LocalDate.now())) {
            throw new BadRequestException("Registration deadline has passed");
        }

        long count = eventRegistrationRepository.countByEventId(eventId);
        if (event.getMaxParticipants() > 0 && count >= event.getMaxParticipants()) {
            throw new BadRequestException("Registration limit reached for this event");
        }

        EventRegistration registration = new EventRegistration();
        registration.setEvent(event);
        registration.setUser(currentUser);
        registration.setAttendanceStatus("ABSENT");
        
        // Generate mock unique QR code token
        String qrToken = "CAMPUSCONNECT-REG-" + eventId + "-" + currentUser.getId() + "-" + System.currentTimeMillis();
        registration.setQrCodeData(qrToken);

        eventRegistrationRepository.save(registration);

        notificationService.createNotification(
            currentUser,
            "Event Registered: " + event.getName(),
            "Registration confirmed for " + event.getName() + "! Your QR Code is ready on your dashboard.",
            "EVENT_ADDED"
        );

        return getEventById(eventId, currentUser);
    }

    @Transactional
    public EventDto cancelRegistration(Long eventId, User currentUser) {
        EventRegistration registration = eventRegistrationRepository.findByEventIdAndUserId(eventId, currentUser.getId())
                .orElseThrow(() -> new BadRequestException("You are not registered for this event"));
        
        eventRegistrationRepository.delete(registration);
        return getEventById(eventId, currentUser);
    }

    @Transactional
    public EventDto bookmarkEvent(Long eventId, User currentUser) {
        Event event = eventRepository.findById(eventId)
                .orElseThrow(() -> new ResourceNotFoundException("Event not found with id: " + eventId));
        
        if (eventBookmarkRepository.existsByEventIdAndUserId(eventId, currentUser.getId())) {
            throw new BadRequestException("Event is already bookmarked");
        }

        EventBookmark bookmark = new EventBookmark();
        bookmark.setEvent(event);
        bookmark.setUser(currentUser);
        eventBookmarkRepository.save(bookmark);

        return getEventById(eventId, currentUser);
    }

    @Transactional
    public EventDto unbookmarkEvent(Long eventId, User currentUser) {
        EventBookmark bookmark = eventBookmarkRepository.findByEventIdAndUserId(eventId, currentUser.getId())
                .orElseThrow(() -> new BadRequestException("Event is not bookmarked"));
        
        eventBookmarkRepository.delete(bookmark);
        return getEventById(eventId, currentUser);
    }

    @Transactional
    public void submitFeedback(Long eventId, FeedbackRequest feedback, User currentUser) {
        EventRegistration registration = eventRegistrationRepository.findByEventIdAndUserId(eventId, currentUser.getId())
                .orElseThrow(() -> new BadRequestException("You must be registered to submit feedback"));
        
        if (!"PRESENT".equals(registration.getAttendanceStatus())) {
            throw new BadRequestException("You can only submit feedback if you attended the event");
        }

        registration.setFeedbackRating(feedback.getRating());
        registration.setFeedbackComment(feedback.getComment());
        eventRegistrationRepository.save(registration);
    }

    @Transactional
    public void markAttendance(Long eventId, Long studentUserId, String status) {
        EventRegistration registration = eventRegistrationRepository.findByEventIdAndUserId(eventId, studentUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Registration record not found"));
        
        if (!status.equals("PRESENT") && !status.equals("ABSENT")) {
            throw new BadRequestException("Invalid status: must be PRESENT or ABSENT");
        }

        registration.setAttendanceStatus(status);
        eventRegistrationRepository.save(registration);

        // Notify student if marked present, enabling certificate downloads
        if (status.equals("PRESENT")) {
            notificationService.createNotification(
                registration.getUser(),
                "Attendance Marked Present for " + registration.getEvent().getName(),
                "Congratulations! You can now download your Participation Certificate from your dashboard.",
                "EVENT_ADDED"
            );
        }
    }

    public List<RegistrationDto> getEventRegistrations(Long eventId) {
        if (!eventRepository.existsById(eventId)) {
            throw new ResourceNotFoundException("Event not found with id: " + eventId);
        }
        return eventRegistrationRepository.findByEventId(eventId).stream()
                .map(DtoMapper::toRegistrationDto)
                .collect(Collectors.toList());
    }

    public List<EventDto> getBookmarkedEvents(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        return eventBookmarkRepository.findByUserId(userId).stream()
                .map(bookmark -> getEventById(bookmark.getEvent().getId(), user))
                .collect(Collectors.toList());
    }

    public List<EventDto> getRegisteredEvents(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        return eventRegistrationRepository.findByUserId(userId).stream()
                .map(reg -> getEventById(reg.getEvent().getId(), user))
                .collect(Collectors.toList());
    }

    public List<EventCategoryDto> getEventCategories() {
        return eventCategoryRepository.findAll().stream()
                .map(cat -> new EventCategoryDto(cat.getId(), cat.getName(), cat.getDescription()))
                .collect(Collectors.toList());
    }

    @Transactional
    public EventCategoryDto createCategory(EventCategoryDto dto) {
        if (eventCategoryRepository.findByName(dto.getName()).isPresent()) {
            throw new BadRequestException("Category already exists");
        }
        EventCategory cat = new EventCategory();
        cat.setName(dto.getName());
        cat.setDescription(dto.getDescription());
        EventCategory saved = eventCategoryRepository.save(cat);
        return new EventCategoryDto(saved.getId(), saved.getName(), saved.getDescription());
    }
}
