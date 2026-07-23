package com.campusconnect.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.DocumentReference;
import lombok.*;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Document(collection = "events")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
public class Event {
    @Id
    private Long id;

    private String name;
    private String description;
    private String bannerUrl;
    private LocalDate date;
    private LocalTime time;
    private String venue;

    @DocumentReference(lazy = true)
    private EventCategory category;

    private LocalDate registrationDeadline;
    private String registrationLink;
    private Integer maxParticipants = 0;

    @DocumentReference(lazy = true)
    private Club conductingClub;

    @DocumentReference(lazy = true)
    private User createdBy;

    @DocumentReference(lazy = true)
    private List<EventRegistration> registrations = new ArrayList<>();

    private LocalDateTime createdAt = LocalDateTime.now();
}
