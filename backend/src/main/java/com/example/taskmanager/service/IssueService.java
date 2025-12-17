package com.example.taskmanager.service;

import com.example.taskmanager.dto.IssueRequest;
import com.example.taskmanager.dto.IssueResponse;
import com.example.taskmanager.dto.IssueStatsResponse;
import com.example.taskmanager.entity.Issue;
import com.example.taskmanager.entity.Priority;
import com.example.taskmanager.entity.Project;
import com.example.taskmanager.entity.Status;
import com.example.taskmanager.entity.User;
import com.example.taskmanager.exception.BadRequestException;
import com.example.taskmanager.exception.ResourceNotFoundException;
import com.example.taskmanager.repository.IssueRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@Slf4j
@Transactional(readOnly = true)
public class IssueService {

    private final IssueRepository issueRepository;
    private final ProjectService projectService;
    private final UserService userService;

    public IssueService(IssueRepository issueRepository, ProjectService projectService, UserService userService) {
        this.issueRepository = issueRepository;
        this.projectService = projectService;
        this.userService = userService;
    }

    @Transactional
    public IssueResponse createIssue(IssueRequest request) {
        Project project = projectService.getProjectEntity(request.getProjectId());
        User assignee = userService.getById(request.getAssigneeId());
        Issue issue = Issue.builder()
                .title(request.getTitle())
                .description(request.getDescription())
                .status(request.getStatus() == null ? Status.TODO : request.getStatus())
                .priority(request.getPriority())
                .dueDate(request.getDueDate())
                .project(project)
                .assignee(assignee)
                .build();
        Issue saved = issueRepository.save(issue);
        log.info("Created issue {} in project {}", saved.getTitle(), project.getName());
        return mapToResponse(saved);
    }

    public List<IssueResponse> getAllIssues() {
        return issueRepository.findAll().stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public IssueResponse getIssueById(Long issueId) {
        Issue issue = getIssueEntity(issueId);
        return mapToResponse(issue);
    }

    @Transactional
    public IssueResponse updateIssue(Long issueId, IssueRequest request) {
        Issue issue = getIssueEntity(issueId);
        issue.setTitle(request.getTitle());
        issue.setDescription(request.getDescription());
        if (request.getStatus() != null) {
            issue.setStatus(request.getStatus());
        }
        if (request.getPriority() != null) {
            issue.setPriority(request.getPriority());
        }
        issue.setDueDate(request.getDueDate());

        if (request.getProjectId() != null && !request.getProjectId().equals(issue.getProject().getId())) {
            Project project = projectService.getProjectEntity(request.getProjectId());
            issue.setProject(project);
        }
        if (request.getAssigneeId() != null && !request.getAssigneeId().equals(issue.getAssignee().getId())) {
            User assignee = userService.getById(request.getAssigneeId());
            issue.setAssignee(assignee);
        }

        Issue saved = issueRepository.save(issue);
        log.info("Updated issue {}", saved.getId());
        return mapToResponse(saved);
    }

    @Transactional
    public void deleteIssue(Long issueId) {
        Issue issue = getIssueEntity(issueId);
        issueRepository.delete(issue);
        log.info("Deleted issue {}", issueId);
    }

    public List<IssueResponse> getIssuesByProject(Long projectId) {
        if (!projectService.getProjectEntity(projectId).getId().equals(projectId)) {
            throw new ResourceNotFoundException("Project not found with id " + projectId);
        }
        return issueRepository.findByProjectId(projectId).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public List<IssueResponse> getIssuesByUser(Long userId) {
        userService.getById(userId);
        return issueRepository.findByAssigneeId(userId).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public List<IssueResponse> filterIssues(Status status, Priority priority) {
        List<Issue> issues;
        if (status != null && priority != null) {
            issues = issueRepository.findByStatusAndPriority(status, priority);
        } else if (status != null) {
            issues = issueRepository.findByStatus(status);
        } else if (priority != null) {
            issues = issueRepository.findByPriority(priority);
        } else {
            issues = issueRepository.findAll();
        }
        return issues.stream().map(this::mapToResponse).collect(Collectors.toList());
    }

    public IssueStatsResponse getIssueStats(Long projectId) {
        projectService.getProjectEntity(projectId);
        List<Issue> issues = issueRepository.findByProjectId(projectId);
        long completed = issues.stream().filter(issue -> issue.getStatus() == Status.DONE).count();
        long pending = issues.stream().filter(issue -> issue.getStatus() != Status.DONE).count();
        return IssueStatsResponse.builder()
                .totalIssues((long) issues.size())
                .completedIssues(completed)
                .pendingIssues(pending)
                .build();
    }

    Issue getIssueEntity(Long issueId) {
        return issueRepository.findById(issueId)
                .orElseThrow(() -> new ResourceNotFoundException("Issue not found with id " + issueId));
    }

    private IssueResponse mapToResponse(Issue issue) {
        return IssueResponse.builder()
                .id(issue.getId())
                .title(issue.getTitle())
                .description(issue.getDescription())
                .status(issue.getStatus())
                .priority(issue.getPriority())
                .dueDate(issue.getDueDate())
                .createdAt(issue.getCreatedAt())
                .updatedAt(issue.getUpdatedAt())
                .projectId(issue.getProject().getId())
                .projectName(issue.getProject().getName())
                .assigneeId(issue.getAssignee().getId())
                .assigneeUsername(issue.getAssignee().getUsername())
                .build();
    }
}
