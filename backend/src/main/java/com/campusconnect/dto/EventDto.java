package com.campusconnect.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class EventDto {
    private Long id;
    private String name;
    private String description;
    private String bannerUrl;
    private LocalDate date;
    private LocalTime time;
    private String venue;
    private Long categoryId;
    private String categoryName;
    private LocalDate registrationDeadline;
    private String registrationLink;
    private Integer maxParticipants;
    private Long conductingClubId;
    private String conductingClubName;
    private long registrationsCount;
    private boolean bookmarked;
    private boolean registered;
    private String attendanceStatus;
    private String qrCodeData;
    private LocalDateTime createdAt;
}
