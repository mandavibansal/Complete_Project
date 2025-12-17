package com.example.taskmanager.controller;

import com.example.taskmanager.dto.RoleRequest;
import com.example.taskmanager.dto.UserLoginRequest;
import com.example.taskmanager.dto.UserRegisterRequest;
import com.example.taskmanager.dto.UserResponse;
import com.example.taskmanager.service.UserService;
import jakarta.validation.Valid;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/users")
@CrossOrigin(origins = "*")
@Slf4j
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @PostMapping("/register")
    public ResponseEntity<UserResponse> register(@Valid @RequestBody UserRegisterRequest request) {
        UserResponse created = userService.register(request);
        log.info("Registered new user: {}", created.getUsername());
        return new ResponseEntity<>(created, HttpStatus.CREATED);
    }

    @PostMapping("/login")
    public ResponseEntity<UserResponse> login(@Valid @RequestBody UserLoginRequest request) {
        UserResponse response = userService.login(request);
        log.info("User login successful: {}", response.getUsername());
        return ResponseEntity.ok(response);
    }

    @GetMapping
    public ResponseEntity<List<UserResponse>> listUsers(@RequestHeader("X-User-Id") Long currentUserId) {
        userService.requireAdmin(currentUserId);
        return ResponseEntity.ok(userService.getAllUsers());
    }

    @GetMapping("/{id}")
    public ResponseEntity<UserResponse> getUser(@PathVariable Long id,
                                                @RequestHeader("X-User-Id") Long currentUserId) {
        userService.requireAdmin(currentUserId);
        return ResponseEntity.ok(userService.mapToResponse(userService.getById(id)));
    }

    @PutMapping("/{id}/role")
    public ResponseEntity<UserResponse> updateRole(@PathVariable Long id,
                                                   @Valid @RequestBody RoleRequest request,
                                                   @RequestHeader("X-User-Id") Long currentUserId) {
        userService.requireAdmin(currentUserId);
        UserResponse updated = userService.updateRole(id, request.getRole());
        log.info("Updated role for user {} to {}", id, request.getRole());
        return ResponseEntity.ok(updated);
    }
}
