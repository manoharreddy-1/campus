package com.campusconnect.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.DocumentReference;
import lombok.*;
import java.time.LocalDateTime;

@Document(collection = "announcement_likes")
@CompoundIndex(name = "announcement_user_idx", def = "{'announcement': 1, 'user': 1}", unique = true)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
public class AnnouncementLike {
    @Id
    private Long id;

    @DocumentReference(lazy = true)
    private Announcement announcement;

    @DocumentReference(lazy = true)
    private User user;

    private LocalDateTime createdAt = LocalDateTime.now();
}
