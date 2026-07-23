package com.campusconnect.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import java.util.List;
import java.util.Map;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class DashboardStatsDto {
    private Long upcomingEventsCount;
    private Long joinedClubsCount;
    private Long registeredEventsCount;
    private Long unreadNotificationsCount;

    private Long totalUsers;
    private Long totalClubs;
    private Long totalEvents;
    private Long totalRegistrations;
    private List<Map<String, Object>> clubStatistics;
    private List<Map<String, Object>> departmentStatistics;
}
