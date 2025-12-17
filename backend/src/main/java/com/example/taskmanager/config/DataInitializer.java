package com.example.taskmanager.config;

import com.example.taskmanager.entity.Project;
import com.example.taskmanager.entity.Role;
import com.example.taskmanager.entity.User;
import com.example.taskmanager.repository.ProjectRepository;
import com.example.taskmanager.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class DataInitializer {

    @Bean
    public CommandLineRunner initializeUsers(UserRepository userRepository) {
        return args -> {
            if (userRepository.count() == 0) {
                userRepository.save(User.builder()
                        .username("admin")
                        .password("password")
                        .role(Role.ADMIN)
                        .build());

                userRepository.save(User.builder()
                        .username("user")
                        .password("password")
                        .role(Role.USER)
                        .build());
            }
        };
    }

    @Bean
    public CommandLineRunner initializeProjects(ProjectRepository projectRepository) {
        return args -> {
            if (projectRepository.count() == 0) {
                projectRepository.save(Project.builder()
                        .name("Mini Jira")
                        .description("Default project for issue tracking")
                        .build());
            }
        };
    }
}
