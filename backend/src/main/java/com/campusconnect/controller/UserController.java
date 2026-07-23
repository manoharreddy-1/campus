package com.campusconnect.controller;

import com.campusconnect.dto.ProfileDto;
import com.campusconnect.dto.UserResponse;
import com.campusconnect.entity.User;
import com.campusconnect.service.AuthService;
import com.campusconnect.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {
    private final UserService userService;
    private final AuthService authService;

    @PutMapping("/profile")
    public ResponseEntity<UserResponse> updateProfile(@RequestBody ProfileDto profileDto) {
        User currentUser = authService.getCurrentAuthenticatedUser();
        return ResponseEntity.ok(userService.updateProfile(currentUser.getId(), profileDto));
    }

    @GetMapping("/students")
    public ResponseEntity<List<UserResponse>> getAllStudents() {
        return ResponseEntity.ok(userService.getAllStudents());
    }
}
