package com.campusconnect.service;

import com.campusconnect.dto.ProfileDto;
import com.campusconnect.dto.UserResponse;
import com.campusconnect.entity.Profile;
import com.campusconnect.entity.User;
import com.campusconnect.exception.ResourceNotFoundException;
import com.campusconnect.mapper.DtoMapper;
import com.campusconnect.repository.ClubMemberRepository;
import com.campusconnect.repository.EventRegistrationRepository;
import com.campusconnect.repository.ProfileRepository;
import com.campusconnect.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class UserService {
    private final UserRepository userRepository;
    private final ProfileRepository profileRepository;
    private final ClubMemberRepository clubMemberRepository;
    private final EventRegistrationRepository eventRegistrationRepository;

    @Transactional
    public UserResponse updateProfile(Long userId, ProfileDto profileDto) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + userId));
        
        Profile profile = user.getProfile();
        if (profile == null) {
            profile = new Profile();
            profile.setUser(user);
        }
        profile.setBio(profileDto.getBio());
        profile.setProfilePicUrl(profileDto.getProfilePicUrl());
        profile.setGithubLink(profileDto.getGithubLink());
        profile.setLinkedinLink(profileDto.getLinkedinLink());
        profile.setContactNumber(profileDto.getContactNumber());
        
        profileRepository.save(profile);
        user.setProfile(profile);
        return DtoMapper.toUserResponse(user, calculatePoints(userId));
    }

    public List<UserResponse> getAllStudents() {
        return userRepository.findAll().stream()
                .filter(u -> u.getRoles().stream().anyMatch(r -> r.getName().equals("STUDENT")))
                .map(u -> DtoMapper.toUserResponse(u, calculatePoints(u.getId())))
                .collect(Collectors.toList());
    }

    public UserResponse getUserDetails(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + userId));
        return DtoMapper.toUserResponse(user, calculatePoints(userId));
    }

    private int calculatePoints(Long userId) {
        int clubCount = clubMemberRepository.findByUserId(userId).size();
        var registrations = eventRegistrationRepository.findByUserId(userId);
        int regCount = registrations.size();
        long attendedCount = registrations.stream()
                .filter(r -> "ATTENDED".equals(r.getAttendanceStatus()) || "PRESENT".equals(r.getAttendanceStatus()))
                .count();
        // Formula: Base 100 + 50 per club + 20 per registered event + 100 per attended event
        return 100 + (clubCount * 50) + (regCount * 20) + ((int) attendedCount * 100);
    }
}
