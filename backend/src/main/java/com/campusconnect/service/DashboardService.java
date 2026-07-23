package com.campusconnect.service;

import com.campusconnect.dto.DashboardStatsDto;
import com.campusconnect.dto.EventDto;
import com.campusconnect.entity.*;
import com.campusconnect.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.time.LocalDate;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class DashboardService {
    private final UserRepository userRepository;
    private final ClubRepository clubRepository;
    private final EventRepository eventRepository;
    private final EventRegistrationRepository eventRegistrationRepository;
    private final ClubMemberRepository clubMemberRepository;
    private final NotificationRepository notificationRepository;
    private final AnnouncementRepository announcementRepository;
    private final EventService eventService;

    public DashboardStatsDto getStudentStats(Long userId) {
        long joinedClubs = clubMemberRepository.findByUserId(userId).size();
        long registeredEvents = eventRegistrationRepository.findByUserId(userId).size();
        long unreadNotifs = notificationRepository.countByUserIdAndIsRead(userId, false);
        
        long upcomingEvents = eventRepository.findAll().stream()
                .filter(e -> e.getDate().isAfter(LocalDate.now().minusDays(1)))
                .count();

        DashboardStatsDto stats = new DashboardStatsDto();
        stats.setJoinedClubsCount(joinedClubs);
        stats.setRegisteredEventsCount(registeredEvents);
        stats.setUnreadNotificationsCount(unreadNotifs);
        stats.setUpcomingEventsCount(upcomingEvents);
        return stats;
    }

    public List<EventDto> getRecommendations(User user) {
        List<Club> joinedClubs = clubMemberRepository.findByUserId(user.getId()).stream()
                .map(ClubMember::getClub)
                .collect(Collectors.toList());
        Set<Long> joinedClubIds = joinedClubs.stream().map(Club::getId).collect(Collectors.toSet());

        List<Event> upcomingEvents = eventRepository.findAll().stream()
                .filter(e -> e.getDate().isAfter(LocalDate.now().minusDays(1)))
                .collect(Collectors.toList());

        return upcomingEvents.stream()
                .filter(e -> {
                    boolean isRegistered = eventRegistrationRepository.existsByEventIdAndUserId(e.getId(), user.getId());
                    if (isRegistered) return false;

                    boolean clubMatch = joinedClubIds.contains(e.getConductingClub().getId());
                    boolean deptMatch = e.getDescription().toLowerCase().contains(user.getDepartment().toLowerCase()) 
                                     || e.getName().toLowerCase().contains(user.getDepartment().toLowerCase());
                    return clubMatch || deptMatch;
                })
                .limit(5)
                .map(e -> eventService.getEventById(e.getId(), user))
                .collect(Collectors.toList());
    }

    public DashboardStatsDto getAdminStats() {
        long totalUsers = userRepository.count();
        long totalClubs = clubRepository.count();
        long totalEvents = eventRepository.count();
        long totalRegistrations = eventRegistrationRepository.count();

        List<Map<String, Object>> clubStats = new ArrayList<>();
        List<Club> clubs = clubRepository.findAll();
        for (Club club : clubs) {
            Map<String, Object> cStat = new HashMap<>();
            cStat.put("id", club.getId());
            cStat.put("name", club.getName());
            cStat.put("membersCount", clubMemberRepository.countByClubId(club.getId()));
            cStat.put("eventsCount", eventRepository.findByConductingClubId(club.getId()).size());
            cStat.put("announcementsCount", announcementRepository.findByClubId(club.getId()).size());
            
            long score = ((Number) cStat.get("membersCount")).longValue() * 5 + ((Number) cStat.get("eventsCount")).longValue() * 15;
            cStat.put("score", score);
            
            clubStats.add(cStat);
        }

        clubStats.sort((c1, c2) -> Long.compare(((Number) c2.get("score")).longValue(), ((Number) c1.get("score")).longValue()));
        
        for (int i = 0; i < clubStats.size(); i++) {
            clubStats.get(i).put("rank", i + 1);
        }

        List<Map<String, Object>> deptStats = new ArrayList<>();
        List<User> students = userRepository.findAll().stream()
                .filter(u -> u.getRoles().stream().anyMatch(r -> r.getName().equals("STUDENT")))
                .collect(Collectors.toList());
        Map<String, Long> deptCounts = students.stream()
                .collect(Collectors.groupingBy(User::getDepartment, Collectors.counting()));
        
        for (Map.Entry<String, Long> entry : deptCounts.entrySet()) {
            Map<String, Object> dStat = new HashMap<>();
            dStat.put("department", entry.getKey());
            dStat.put("studentsCount", entry.getValue());
            deptStats.add(dStat);
        }

        DashboardStatsDto stats = new DashboardStatsDto();
        stats.setTotalUsers(totalUsers);
        stats.setTotalClubs(totalClubs);
        stats.setTotalEvents(totalEvents);
        stats.setTotalRegistrations(totalRegistrations);
        stats.setClubStatistics(clubStats);
        stats.setDepartmentStatistics(deptStats);
        return stats;
    }
}
