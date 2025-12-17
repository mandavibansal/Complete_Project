package com.example.taskmanager.service;

import com.example.taskmanager.entity.Priority;
import com.example.taskmanager.entity.Status;
import com.example.taskmanager.entity.Task;
import com.example.taskmanager.entity.TaskCategory;
import com.example.taskmanager.exception.ResourceNotFoundException;
import com.example.taskmanager.repository.TaskRepository;
import java.util.List;
import org.springframework.stereotype.Service;

@Service
public class TaskService {
    private final TaskRepository taskRepository;

    public TaskService(TaskRepository taskRepository) {
        this.taskRepository = taskRepository;
    }

    public Task createTask(Task task) {
        if (task.getStatus() == null) {
            task.setStatus(Status.TODO);
        }
        if (task.getPriority() == null) {
            task.setPriority(Priority.MEDIUM);
        }
        if (task.getCategory() == null) {
            task.setCategory(TaskCategory.FEATURE);
        }
        return taskRepository.save(task);
    }

    public List<Task> getAllTasks() {
        return taskRepository.findAll();
    }

    public Task updateStatus(Long id) {
        Task task = getTaskById(id);
        Status status = task.getStatus() == null ? Status.TODO : task.getStatus();
        task.setStatus(status == Status.DONE ? Status.TODO : Status.DONE);
        return taskRepository.save(task);
    }

    public Task getTaskById(Long id) {
        return taskRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Task not found with id " + id));
    }

    public List<Task> getTasksByUserId(Long userId) {
        return taskRepository.findByUserId(userId);
    }

    public Task updateTask(Long id, Task updatedTask) {
        Task existingTask = getTaskById(id);
        existingTask.setTitle(updatedTask.getTitle());
        existingTask.setDescription(updatedTask.getDescription());
        existingTask.setStatus(updatedTask.getStatus() == null ? existingTask.getStatus() : updatedTask.getStatus());
        existingTask.setPriority(updatedTask.getPriority() == null ? existingTask.getPriority() : updatedTask.getPriority());
        existingTask.setCategory(updatedTask.getCategory() == null ? existingTask.getCategory() : updatedTask.getCategory());
        existingTask.setDueDate(updatedTask.getDueDate() == null ? existingTask.getDueDate() : updatedTask.getDueDate());
        existingTask.setUserId(updatedTask.getUserId());
        return taskRepository.save(existingTask);
    }

    public void deleteTask(Long id) {
        Task existingTask = getTaskById(id);
        taskRepository.delete(existingTask);
    }
}
