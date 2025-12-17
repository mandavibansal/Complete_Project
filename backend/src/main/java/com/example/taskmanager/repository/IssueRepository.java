package com.example.taskmanager.repository;

import com.example.taskmanager.entity.Issue;
import com.example.taskmanager.entity.Priority;
import com.example.taskmanager.entity.Status;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface IssueRepository extends JpaRepository<Issue, Long> {
    List<Issue> findByProjectId(Long projectId);
    List<Issue> findByAssigneeId(Long assigneeId);
    List<Issue> findByStatus(Status status);
    List<Issue> findByPriority(Priority priority);
    List<Issue> findByStatusAndPriority(Status status, Priority priority);
}
