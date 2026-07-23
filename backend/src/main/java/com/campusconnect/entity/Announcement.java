package com.campusconnect.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.DocumentReference;
import lombok.*;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Document(collection = "announcements")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
public class Announcement {
    @Id
    private Long id;

    @DocumentReference(lazy = true)
    private Club club;

    private String title;
    private String content;
    private String imageUrl;
    private String category = "ANNOUNCEMENT"; // ANNOUNCEMENT, RESULT, CIRCULAR, MEETING

    @DocumentReference(lazy = true)
    private User createdBy;

    @DocumentReference(lazy = true)
    private List<AnnouncementComment> comments = new ArrayList<>();

    @DocumentReference(lazy = true)
    private List<AnnouncementLike> likes = new ArrayList<>();

    private LocalDateTime createdAt = LocalDateTime.now();
}
