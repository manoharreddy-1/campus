package com.campusconnect.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class ClubMemberDto {
    private Long id;
    private Long userId;
    private String userName;
    private String userEmail;
    private String rollNumber;
    private String department;
    private Integer year;
    private String roleInClub;
    private Long wingId;
    private String wingName;
    private LocalDateTime joinedAt;
}
