package com.campusconnect.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.DocumentReference;
import lombok.*;
import java.time.LocalDateTime;

@Document(collection = "club_members")
@CompoundIndex(name = "club_user_idx", def = "{'club': 1, 'user': 1}", unique = true)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
public class ClubMember {
    @Id
    private Long id;

    @DocumentReference(lazy = true)
    private Club club;

    @DocumentReference(lazy = true)
    private User user;

    @DocumentReference(lazy = true)
    private ClubWing wing;

    private String roleInClub = "MEMBER"; // MEMBER, LEAD
    private LocalDateTime joinedAt = LocalDateTime.now();
}
