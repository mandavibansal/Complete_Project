package com.example.taskmanager.service;

import com.example.taskmanager.dto.UserLoginRequest;
import com.example.taskmanager.dto.UserRegisterRequest;
import com.example.taskmanager.dto.UserResponse;
import com.example.taskmanager.entity.Role;
import com.example.taskmanager.entity.User;
import com.example.taskmanager.exception.BadRequestException;
import com.example.taskmanager.exception.ResourceNotFoundException;
import com.example.taskmanager.exception.UnauthorizedException;
import com.example.taskmanager.repository.UserRepository;
import java.util.List;
import java.util.stream.Collectors;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Slf4j
@Transactional(readOnly = true)
public class UserService {

    private final UserRepository userRepository;

    public UserService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @Transactional
    public UserResponse register(UserRegisterRequest request) {
        userRepository.findByUsername(request.getUsername()).ifPresent(user -> {
            throw new BadRequestException("Username already exists");
        });

        User user = User.builder()
                .username(request.getUsername())
                .password(request.getPassword())
                .role(request.getRole() == null ? Role.USER : request.getRole())
                .build();

        User saved = userRepository.save(user);
        log.info("Registered new user: {}", saved.getUsername());
        return mapToResponse(saved);
    }

    public UserResponse login(UserLoginRequest request) {
        User user = userRepository.findByUsername(request.getUsername())
                .orElseThrow(() -> new UnauthorizedException("Invalid username or password"));

        if (!user.getPassword().equals(request.getPassword())) {
            throw new UnauthorizedException("Invalid username or password");
        }

        log.info("User logged in: {}", user.getUsername());
        return mapToResponse(user);
    }

    public User getById(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id " + id));
    }

    public List<UserResponse> getAllUsers() {
        return userRepository.findAll().stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public void requireAdmin(Long requesterId) {
        User requester = getById(requesterId);
        if (requester.getRole() != Role.ADMIN) {
            throw new UnauthorizedException("Admin privileges are required for this action");
        }
    }

    @Transactional
    public UserResponse updateRole(Long userId, Role role) {
        User user = getById(userId);
        user.setRole(role);
        User saved = userRepository.save(user);
        return mapToResponse(saved);
    }

    public UserResponse mapToResponse(User user) {
        return UserResponse.builder()
                .id(user.getId())
                .username(user.getUsername())
                .role(user.getRole())
                .build();
    }
}
