package com.campusconnect.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.DocumentReference;
import lombok.*;
import java.time.LocalDateTime;

@Document(collection = "notifications")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
public class Notification {
    @Id
    private Long id;

    @DocumentReference(lazy = true)
    private User user;

    private String title;
    private String message;
    private Boolean isRead = false;
    private String type; // EVENT_ADDED, DEADLINE_NEAR, ANNOUNCEMENT_POSTED, CLUB_JOINED
    private LocalDateTime createdAt = LocalDateTime.now();
}
