package com.campusconnect.controller;

import com.campusconnect.dto.DashboardStatsDto;
import com.campusconnect.dto.EventDto;
import com.campusconnect.entity.User;
import com.campusconnect.service.AuthService;
import com.campusconnect.service.DashboardService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import java.util.List;

@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
public class DashboardController {
    private final DashboardService dashboardService;
    private final AuthService authService;

    @GetMapping("/student")
    public ResponseEntity<DashboardStatsDto> getStudentStats() {
        User currentUser = authService.getCurrentAuthenticatedUser();
        return ResponseEntity.ok(dashboardService.getStudentStats(currentUser.getId()));
    }

    @GetMapping("/admin")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<DashboardStatsDto> getAdminStats() {
        return ResponseEntity.ok(dashboardService.getAdminStats());
    }

    @GetMapping("/recommendations")
    public ResponseEntity<List<EventDto>> getRecommendations() {
        User currentUser = authService.getCurrentAuthenticatedUser();
        return ResponseEntity.ok(dashboardService.getRecommendations(currentUser));
    }
}
