package com.campusconnect.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class ProfileDto {
    private String bio;
    private String profilePicUrl;
    private String githubLink;
    private String linkedinLink;
    private String contactNumber;
}
