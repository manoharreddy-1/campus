package com.campusconnect.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import java.util.Set;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class UserResponse {
    private Long id;
    private String name;
    private String rollNumber;
    private String email;
    private String department;
    private Integer year;
    private Set<String> roles;
    private ProfileDto profile;
    private Integer points;
}
