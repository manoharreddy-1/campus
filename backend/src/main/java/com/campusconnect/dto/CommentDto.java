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
public class CommentDto {
    private Long id;
    private Long announcementId;
    private Long userId;
    private String userName;
    private String userRollNumber;
    private String userDepartment;
    private String userProfilePic;
    private String commentText;
    private LocalDateTime createdAt;
}
