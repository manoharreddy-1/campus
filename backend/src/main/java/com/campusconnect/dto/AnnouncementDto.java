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
public class AnnouncementDto {
    private Long id;
    private Long clubId;
    private String clubName;
    private String clubLogo;
    private String title;
    private String content;
    private String imageUrl;
    private String category;
    private String createdByName;
    private LocalDateTime createdAt;
    private long likesCount;
    private long commentsCount;
    private boolean likedByMe;
}
