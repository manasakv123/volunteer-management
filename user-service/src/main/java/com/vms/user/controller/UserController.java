package com.vms.user.controller;

import com.vms.user.dto.UserProfileDto;
import com.vms.user.service.UserService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping("/me")
    public ResponseEntity<UserProfileDto> getMe(Authentication auth) {
        return ResponseEntity.ok(userService.getProfile(auth.getName()));
    }

    @GetMapping("/volunteers")
    public ResponseEntity<List<String>> getVolunteerIds() {
        return ResponseEntity.ok(userService.getVolunteerIds());
    }

    @GetMapping("/all")
    public ResponseEntity<List<UserProfileDto>> getAllUsers() {
        return ResponseEntity.ok(userService.getAllUsers());
    }

    @PutMapping("/me")
    public ResponseEntity<UserProfileDto> updateMe(@RequestBody UserProfileDto dto, Authentication auth) {
        return ResponseEntity.ok(userService.updateProfile(auth.getName(), dto));
    }

    @PatchMapping("/me")
    public ResponseEntity<UserProfileDto> patchMe(@RequestBody UserProfileDto dto, Authentication auth) {
        return ResponseEntity.ok(userService.updateProfile(auth.getName(), dto));
    }

    @GetMapping("/by-username/{username}")
    public ResponseEntity<UserProfileDto> getByUsername(@PathVariable String username) {
        return ResponseEntity.ok(userService.getProfileByUsername(username));
    }

    @PutMapping("/{id}/role")
    public ResponseEntity<UserProfileDto> updateRole(
            @PathVariable String id,
            @RequestBody Map<String, String> body,
            @RequestHeader(value = "X-User-Role", defaultValue = "") String callerRole) {
        if (!"ADMIN".equals(callerRole)) {
            return ResponseEntity.status(403).build();
        }
        return ResponseEntity.ok(userService.updateRole(id, body.get("role")));
    }
}
