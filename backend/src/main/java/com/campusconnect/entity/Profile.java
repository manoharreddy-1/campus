package com.campusconnect.entity;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.DocumentReference;
import lombok.*;

@Document(collection = "profiles")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Profile {
    @Id
    private Long id;

    @DocumentReference(lazy = true)
    private User user;

    private String bio;
    private String profilePicUrl;
    private String githubLink;
    private String linkedinLink;
    private String contactNumber;
}
