package com.campusconnect.controller;

import com.campusconnect.dto.EventCategoryDto;
import com.campusconnect.dto.EventDto;
import com.campusconnect.dto.FeedbackRequest;
import com.campusconnect.dto.RegistrationDto;
import com.campusconnect.entity.User;
import com.campusconnect.service.AuthService;
import com.campusconnect.service.EventService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/events")
@RequiredArgsConstructor
public class EventController {
    private final EventService eventService;
    private final AuthService authService;

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<EventDto> createEvent(@Valid @RequestBody EventDto eventDto) {
        User currentUser = authService.getCurrentAuthenticatedUser();
        return ResponseEntity.ok(eventService.createEvent(eventDto, currentUser));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<EventDto> updateEvent(@PathVariable Long id, @Valid @RequestBody EventDto eventDto) {
        return ResponseEntity.ok(eventService.updateEvent(id, eventDto));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deleteEvent(@PathVariable Long id) {
        eventService.deleteEvent(id);
        return ResponseEntity.ok().build();
    }

    @GetMapping
    public ResponseEntity<List<EventDto>> getAllEvents() {
        User currentUser = authService.getCurrentUserOrNull();
        return ResponseEntity.ok(eventService.getAllEvents(currentUser));
    }

    @GetMapping("/{id}")
    public ResponseEntity<EventDto> getEventById(@PathVariable Long id) {
        User currentUser = authService.getCurrentUserOrNull();
        return ResponseEntity.ok(eventService.getEventById(id, currentUser));
    }

    @PostMapping("/{id}/register")
    public ResponseEntity<EventDto> registerForEvent(@PathVariable Long id) {
        User currentUser = authService.getCurrentAuthenticatedUser();
        return ResponseEntity.ok(eventService.registerForEvent(id, currentUser));
    }

    @PostMapping("/{id}/unregister")
    public ResponseEntity<EventDto> cancelRegistration(@PathVariable Long id) {
        User currentUser = authService.getCurrentAuthenticatedUser();
        return ResponseEntity.ok(eventService.cancelRegistration(id, currentUser));
    }

    @PostMapping("/{id}/bookmark")
    public ResponseEntity<EventDto> bookmarkEvent(@PathVariable Long id) {
        User currentUser = authService.getCurrentAuthenticatedUser();
        return ResponseEntity.ok(eventService.bookmarkEvent(id, currentUser));
    }

    @PostMapping("/{id}/unbookmark")
    public ResponseEntity<EventDto> unbookmarkEvent(@PathVariable Long id) {
        User currentUser = authService.getCurrentAuthenticatedUser();
        return ResponseEntity.ok(eventService.unbookmarkEvent(id, currentUser));
    }

    @PostMapping("/{id}/feedback")
    public ResponseEntity<Void> submitFeedback(@PathVariable Long id, @Valid @RequestBody FeedbackRequest feedback) {
        User currentUser = authService.getCurrentAuthenticatedUser();
        eventService.submitFeedback(id, feedback, currentUser);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/{id}/registrations")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<RegistrationDto>> getEventRegistrations(@PathVariable Long id) {
        return ResponseEntity.ok(eventService.getEventRegistrations(id));
    }

    @PutMapping("/{id}/registrations/{userId}/attendance")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> markAttendance(
            @PathVariable Long id, 
            @PathVariable Long userId, 
            @RequestParam String status) {
        eventService.markAttendance(id, userId, status);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/bookmarked")
    public ResponseEntity<List<EventDto>> getBookmarkedEvents() {
        User currentUser = authService.getCurrentAuthenticatedUser();
        return ResponseEntity.ok(eventService.getBookmarkedEvents(currentUser.getId()));
    }

    @GetMapping("/registered")
    public ResponseEntity<List<EventDto>> getRegisteredEvents() {
        User currentUser = authService.getCurrentAuthenticatedUser();
        return ResponseEntity.ok(eventService.getRegisteredEvents(currentUser.getId()));
    }

    @GetMapping("/categories")
    public ResponseEntity<List<EventCategoryDto>> getEventCategories() {
        return ResponseEntity.ok(eventService.getEventCategories());
    }

    @PostMapping("/categories")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<EventCategoryDto> createCategory(@RequestBody EventCategoryDto dto) {
        return ResponseEntity.ok(eventService.createCategory(dto));
    }
}
