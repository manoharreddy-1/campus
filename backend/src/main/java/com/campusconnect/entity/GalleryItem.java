package com.campusconnect.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.DocumentReference;
import lombok.*;
import java.time.LocalDateTime;

@Document(collection = "event_gallery")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
public class GalleryItem {
    @Id
    private Long id;

    @DocumentReference(lazy = true)
    private Event event;

    private String mediaUrl;
    private String mediaType = "IMAGE"; // IMAGE, VIDEO
    private LocalDateTime createdAt = LocalDateTime.now();
}
