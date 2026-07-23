package com.campusconnect.controller;

import com.campusconnect.dto.ClubDto;
import com.campusconnect.dto.ClubMemberDto;
import com.campusconnect.dto.ClubWingDto;
import com.campusconnect.entity.User;
import com.campusconnect.service.AuthService;
import com.campusconnect.service.ClubService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/clubs")
@RequiredArgsConstructor
public class ClubController {
    private final ClubService clubService;
    private final AuthService authService;

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ClubDto> createClub(@RequestBody ClubDto clubDto) {
        return ResponseEntity.ok(clubService.createClub(clubDto));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ClubDto> updateClub(@PathVariable Long id, @RequestBody ClubDto clubDto) {
        return ResponseEntity.ok(clubService.updateClub(id, clubDto));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deleteClub(@PathVariable Long id) {
        clubService.deleteClub(id);
        return ResponseEntity.ok().build();
    }

    @GetMapping
    public ResponseEntity<List<ClubDto>> getAllClubs() {
        User currentUser = authService.getCurrentUserOrNull();
        return ResponseEntity.ok(clubService.getAllClubs(currentUser));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ClubDto> getClubById(@PathVariable Long id) {
        User currentUser = authService.getCurrentUserOrNull();
        return ResponseEntity.ok(clubService.getClubById(id, currentUser));
    }

    @PostMapping("/{id}/wings")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ClubWingDto> addClubWing(@PathVariable Long id, @RequestBody ClubWingDto wingDto) {
        return ResponseEntity.ok(clubService.addClubWing(id, wingDto));
    }

    @PostMapping("/{id}/join")
    public ResponseEntity<ClubDto> joinClub(@PathVariable Long id, @RequestParam(required = false) Long wingId) {
        User currentUser = authService.getCurrentAuthenticatedUser();
        return ResponseEntity.ok(clubService.joinClub(id, wingId, currentUser));
    }

    @PostMapping("/{id}/leave")
    public ResponseEntity<ClubDto> leaveClub(@PathVariable Long id) {
        User currentUser = authService.getCurrentAuthenticatedUser();
        return ResponseEntity.ok(clubService.leaveClub(id, currentUser));
    }

    @GetMapping("/{id}/members")
    public ResponseEntity<List<ClubMemberDto>> getClubMembers(@PathVariable Long id) {
        return ResponseEntity.ok(clubService.getClubMembers(id));
    }

    @PutMapping("/{id}/members/{userId}/role")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> promoteMember(
            @PathVariable Long id, 
            @PathVariable Long userId, 
            @RequestParam String role) {
        clubService.promoteMember(id, userId, role);
        return ResponseEntity.ok().build();
    }
}
