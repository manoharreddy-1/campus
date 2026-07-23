package com.campusconnect.entity;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import lombok.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Document(collection = "achievements")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Achievement {
    @Id
    private Long id;

    private String title;
    private String description;
    private String category; // HACKATHON, PLACEMENT, CERTIFICATION, CLUB, SPORTS
    private String studentName;
    private String studentRollNumber;
    private LocalDate date;
    private String imageUrl;
    private LocalDateTime createdAt = LocalDateTime.now();
}
