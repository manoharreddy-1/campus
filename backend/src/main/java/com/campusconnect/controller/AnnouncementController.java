package com.campusconnect.controller;

import com.campusconnect.dto.AnnouncementDto;
import com.campusconnect.dto.CommentDto;
import com.campusconnect.entity.User;
import com.campusconnect.service.AnnouncementService;
import com.campusconnect.service.AuthService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/announcements")
@RequiredArgsConstructor
public class AnnouncementController {
    private final AnnouncementService announcementService;
    private final AuthService authService;

    @PostMapping
    public ResponseEntity<AnnouncementDto> createAnnouncement(@RequestBody AnnouncementDto dto) {
        User currentUser = authService.getCurrentAuthenticatedUser();
        return ResponseEntity.ok(announcementService.createAnnouncement(dto, currentUser));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteAnnouncement(@PathVariable Long id) {
        // Validation of delete rights (Admin or author) can be verified in service or controller
        User currentUser = authService.getCurrentAuthenticatedUser();
        boolean isAdmin = currentUser.getRoles().stream().anyMatch(r -> r.getName().equals("ADMIN"));
        if (!isAdmin) {
            // Check if club lead if needed, or simply restrict deleting announcements to ADMIN
            return ResponseEntity.status(430).build(); // custom reject
        }
        announcementService.deleteAnnouncement(id);
        return ResponseEntity.ok().build();
    }

    @GetMapping
    public ResponseEntity<List<AnnouncementDto>> getAllAnnouncements() {
        User currentUser = authService.getCurrentUserOrNull();
        return ResponseEntity.ok(announcementService.getAllAnnouncements(currentUser));
    }

    @GetMapping("/club/{clubId}")
    public ResponseEntity<List<AnnouncementDto>> getAnnouncementsByClub(@PathVariable Long clubId) {
        User currentUser = authService.getCurrentUserOrNull();
        return ResponseEntity.ok(announcementService.getAnnouncementsByClub(clubId, currentUser));
    }

    @PostMapping("/{id}/comments")
    public ResponseEntity<CommentDto> addComment(@PathVariable Long id, @RequestBody CommentDto commentDto) {
        User currentUser = authService.getCurrentAuthenticatedUser();
        return ResponseEntity.ok(announcementService.addComment(id, commentDto, currentUser));
    }

    @DeleteMapping("/comments/{commentId}")
    public ResponseEntity<Void> deleteComment(@PathVariable Long commentId) {
        User currentUser = authService.getCurrentAuthenticatedUser();
        announcementService.deleteComment(commentId, currentUser);
        return ResponseEntity.ok().build();
    }

    @PostMapping("/{id}/like")
    public ResponseEntity<Void> likeAnnouncement(@PathVariable Long id) {
        User currentUser = authService.getCurrentAuthenticatedUser();
        announcementService.likeAnnouncement(id, currentUser);
        return ResponseEntity.ok().build();
    }

    @PostMapping("/{id}/unlike")
    public ResponseEntity<Void> unlikeAnnouncement(@PathVariable Long id) {
        User currentUser = authService.getCurrentAuthenticatedUser();
        announcementService.unlikeAnnouncement(id, currentUser);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/{id}/comments")
    public ResponseEntity<List<CommentDto>> getComments(@PathVariable Long id) {
        return ResponseEntity.ok(announcementService.getComments(id));
    }
}
