package com.campusconnect.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class ClubDto {
    private Long id;
    private String name;
    private String description;
    private String facultyCoordinator;
    private String logoUrl;
    private String facebookLink;
    private String twitterLink;
    private String instagramLink;
    private String linkedinLink;
    private List<ClubWingDto> wings;
    private long membersCount;
    private boolean joined;
    private String myRoleInClub;
}
