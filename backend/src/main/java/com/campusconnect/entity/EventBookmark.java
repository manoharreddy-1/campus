package com.campusconnect.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.DocumentReference;
import lombok.*;
import java.time.LocalDateTime;

@Document(collection = "event_bookmarks")
@CompoundIndex(name = "event_bookmark_user_idx", def = "{'event': 1, 'user': 1}", unique = true)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
public class EventBookmark {
    @Id
    private Long id;

    @DocumentReference(lazy = true)
    private Event event;

    @DocumentReference(lazy = true)
    private User user;

    private LocalDateTime createdAt = LocalDateTime.now();
}
