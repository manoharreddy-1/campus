package com.campusconnect.service;

import com.campusconnect.dto.SignupRequest;
import com.campusconnect.dto.UserResponse;
import com.campusconnect.entity.Profile;
import com.campusconnect.entity.Role;
import com.campusconnect.entity.User;
import com.campusconnect.exception.BadRequestException;
import com.campusconnect.exception.ResourceNotFoundException;
import com.campusconnect.exception.UnauthorizedException;
import com.campusconnect.mapper.DtoMapper;
import com.campusconnect.repository.RoleRepository;
import com.campusconnect.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.Collections;

@Service
@RequiredArgsConstructor
public class AuthService {
    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;

    @Transactional
    public UserResponse signup(SignupRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new BadRequestException("Email is already registered");
        }
        if (userRepository.existsByRollNumber(request.getRollNumber())) {
            throw new BadRequestException("Roll number is already registered");
        }

        User user = new User();
        user.setName(request.getName());
        user.setRollNumber(request.getRollNumber());
        user.setEmail(request.getEmail());
        user.setDepartment(request.getDepartment());
        user.setYear(request.getYear());
        user.setPassword(passwordEncoder.encode(request.getPassword()));

        // Assign Role (Simple rule: emails containing 'admin' get ADMIN role, otherwise STUDENT)
        String roleName = request.getEmail().toLowerCase().contains("admin") ? "ADMIN" : "STUDENT";
        Role role = roleRepository.findByName(roleName)
                .orElseThrow(() -> new BadRequestException("Default role " + roleName + " not configured."));
        user.setRoles(Collections.singleton(role));

        // Initialize user profile
        Profile profile = new Profile();
        profile.setUser(user);
        profile.setBio("Hello! I am a student at CampusNexus.");
        profile.setProfilePicUrl("https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=150"); // default modern avatar URL
        user.setProfile(profile);

        User savedUser = userRepository.save(user);
        return DtoMapper.toUserResponse(savedUser);
    }

    public User getCurrentAuthenticatedUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated() || authentication.getPrincipal().equals("anonymousUser")) {
            throw new UnauthorizedException("User is not authenticated");
        }
        
        String email = authentication.getName();
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + email));
    }

    public User getCurrentUserOrNull() {
        try {
            return getCurrentAuthenticatedUser();
        } catch (Exception e) {
            return null;
        }
    }
}
