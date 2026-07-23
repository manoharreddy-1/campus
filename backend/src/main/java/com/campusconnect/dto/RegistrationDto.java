package com.campusconnect.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class RegistrationDto {
    private Long id;
    private Long eventId;
    private String eventName;
    private LocalDate eventDate;
    private Long userId;
    private String userName;
    private String userEmail;
    private String userRollNumber;
    private String userDepartment;
    private Integer userYear;
    private LocalDateTime registrationDate;
    private String attendanceStatus;
    private String qrCodeData;
    private Integer feedbackRating;
    private String feedbackComment;
}
