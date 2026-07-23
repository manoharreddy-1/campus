package com.campusconnect.entity;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.DocumentReference;
import lombok.*;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Document(collection = "clubs")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Club {
    @Id
    private Long id;

    private String name;
    private String description;
    private String facultyCoordinator;
    private String logoUrl;
    private String facebookLink;
    private String twitterLink;
    private String instagramLink;
    private String linkedinLink;

    @DocumentReference(lazy = true)
    private List<ClubWing> wings = new ArrayList<>();

    @DocumentReference(lazy = true)
    private List<ClubMember> members = new ArrayList<>();

    private LocalDateTime createdAt = LocalDateTime.now();
}
