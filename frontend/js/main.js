const baseUrl = 'http://localhost:8080';

const loginPanel = document.getElementById('login-panel');
const dashboardPanel = document.getElementById('dashboard-panel');
const tabButtons = document.querySelectorAll('.tab-button');
const sectionPanels = document.querySelectorAll('.dashboard-section');
const loginForm = document.getElementById('login-form');
const taskForm = document.getElementById('task-form');
const issueForm = document.getElementById('issue-form');
const projectForm = document.getElementById('project-form');
const userForm = document.getElementById('user-form');
const taskTableBody = document.querySelector('#task-table tbody');
const issueTableBody = document.querySelector('#issue-table tbody');
const projectTableBody = document.querySelector('#project-table tbody');
const userTableBody = document.querySelector('#user-table tbody');
const loginMessage = document.getElementById('login-message');
const taskMessage = document.getElementById('task-message');
const issueMessage = document.getElementById('issue-message');
const projectMessage = document.getElementById('project-message');
const userMessage = document.getElementById('user-message');
const logoutButton = document.getElementById('logout-button');
const userBanner = document.getElementById('user-banner');
const currentUserLabel = document.getElementById('current-user');
const currentRoleLabel = document.getElementById('current-role');
const taskSearch = document.getElementById('task-search');
const taskFilterStatus = document.getElementById('task-filter-status');
const taskSort = document.getElementById('task-sort');
const issueSearch = document.getElementById('issue-search');
const issueFilterStatus = document.getElementById('issue-filter-status');
const issueFilterPriority = document.getElementById('issue-filter-priority');
const taskSummary = document.getElementById('task-summary');
const issueSummary = document.getElementById('issue-summary');
const issueProjectInput = document.getElementById('issue-project');
const issueAssigneeInput = document.getElementById('issue-assignee');
const taskCategoryInput = document.getElementById('task-category');
const taskPriorityInput = document.getElementById('task-priority');
const taskStatusInput = document.getElementById('task-status');
const taskDueDateInput = document.getElementById('task-due-date');
const issueDueDateInput = document.getElementById('issue-due-date');
const taskSubmitButton = document.getElementById('task-submit-button');

let currentUser = null;
let taskCache = [];
let issueCache = [];
let projectCache = [];
let userCache = [];
let editTaskId = null;
let editIssueId = null;

loginForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  clearMessage(loginMessage);

  const username = document.getElementById('username').value.trim();
  const password = document.getElementById('password').value;

  if (!username || !password) {
    showMessage(loginMessage, 'Please enter both username and password.', 'error');
    return;
  }

  try {
    currentUser = await apiFetch('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });

    showMessage(loginMessage, 'Login successful.', 'success');
    showUserBanner();
    togglePanels(true);
    await initializeDashboard();
  } catch (error) {
    showMessage(loginMessage, error.message || 'Login failed.', 'error');
  }
});

logoutButton.addEventListener('click', () => {
  currentUser = null;
  loginForm.reset();
  taskForm.reset();
  issueForm.reset();
  projectForm.reset();
  userForm.reset();
  taskSearch.value = '';
  issueSearch.value = '';
  taskFilterStatus.value = 'all';
  issueFilterStatus.value = 'all';
  issueFilterPriority.value = 'all';
  taskCache = [];
  issueCache = [];
  projectCache = [];
  userCache = [];
  taskTableBody.innerHTML = '';
  issueTableBody.innerHTML = '';
  projectTableBody.innerHTML = '';
  userTableBody.innerHTML = '';
  clearMessage(loginMessage);
  clearMessage(taskMessage);
  clearMessage(issueMessage);
  clearMessage(projectMessage);
  clearMessage(userMessage);
  hideUserBanner();
  togglePanels(false);
});

tabButtons.forEach((button) => {
  button.addEventListener('click', () => switchSection(button.dataset.panel));
});

taskForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  clearMessage(taskMessage);

  const title = document.getElementById('task-title').value.trim();
  const description = document.getElementById('task-description').value.trim();
  const category = taskCategoryInput.value;
  const priority = taskPriorityInput.value;
  const status = taskStatusInput.value;
  const dueDate = taskDueDateInput.value || null;

  if (!title || !description) {
    showMessage(taskMessage, 'Task title and description are required.', 'error');
    return;
  }

  const payload = { title, description, category, priority, status, dueDate, userId: currentUser.id };

  try {
    const url = editTaskId ? `/api/tasks/${editTaskId}` : '/api/tasks';
    await apiFetch(url, { method: editTaskId ? 'PUT' : 'POST', body: JSON.stringify(payload) });
    showMessage(taskMessage, editTaskId ? 'Task updated successfully.' : 'Task created successfully.', 'success');
    resetTaskForm();
    await loadTasks();
  } catch (error) {
    showMessage(taskMessage, error.message || 'Unable to save task.', 'error');
  }
});

issueForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  clearMessage(issueMessage);

  const title = document.getElementById('issue-title').value.trim();
  const description = document.getElementById('issue-description').value.trim();
  const projectId = Number(issueProjectInput.value);
  const assigneeId = Number(issueAssigneeInput.value);
  const priority = document.getElementById('issue-priority').value;
  const status = document.getElementById('issue-status').value;
  const dueDate = issueDueDateInput.value || null;

  if (!title || !description || !projectId || !assigneeId) {
    showMessage(issueMessage, 'Title, description, project, and assignee are required.', 'error');
    return;
  }

  const payload = { title, description, projectId, assigneeId, priority, status, dueDate };

  try {
    const url = editIssueId ? `/api/issues/${editIssueId}` : '/api/issues';
    await apiFetch(url, { method: editIssueId ? 'PUT' : 'POST', body: JSON.stringify(payload) });
    showMessage(issueMessage, editIssueId ? 'Issue updated successfully.' : 'Issue created successfully.', 'success');
    resetIssueForm();
    await loadIssues();
  } catch (error) {
    showMessage(issueMessage, error.message || 'Unable to save issue.', 'error');
  }
});

projectForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  clearMessage(projectMessage);

  const name = document.getElementById('project-name').value.trim();
  const description = document.getElementById('project-description').value.trim();

  if (!name) {
    showMessage(projectMessage, 'Project name is required.', 'error');
    return;
  }

  try {
    await apiFetch('/api/projects', { method: 'POST', body: JSON.stringify({ name, description, createdById: currentUser.id }) });
    showMessage(projectMessage, 'Project created successfully.', 'success');
    projectForm.reset();
    await loadProjects();
  } catch (error) {
    showMessage(projectMessage, error.message || 'Unable to create project.', 'error');
  }
});

userForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  clearMessage(userMessage);

  const username = document.getElementById('user-username').value.trim();
  const password = document.getElementById('user-password').value;
  const role = document.getElementById('user-role').value;

  if (!username || !password) {
    showMessage(userMessage, 'Username and password are required.', 'error');
    return;
  }

  try {
    await apiFetch('/api/users/register', { method: 'POST', body: JSON.stringify({ username, password, role }) });
    showMessage(userMessage, 'User created successfully.', 'success');
    userForm.reset();
    await loadUsers();
  } catch (error) {
    showMessage(userMessage, error.message || 'Unable to create user.', 'error');
  }
});

taskTableBody.addEventListener('click', async (event) => {
  const button = event.target.closest('button[data-action]');
  if (!button) return;

  const { action, id } = button.dataset;
  if (action === 'edit') return startEditTask(id);
  if (action === 'update') return await toggleTaskStatus(id);
  if (action === 'delete') return await deleteTask(id);
});

issueTableBody.addEventListener('click', async (event) => {
  const button = event.target.closest('button[data-action]');
  if (!button) return;

  const { action, id } = button.dataset;
  if (action === 'details') return toggleIssueDetails(id);
  if (action === 'edit') return startEditIssue(id);
  if (action === 'delete') return await deleteIssue(id);
});

taskSearch.addEventListener('input', applyTaskFilters);
taskFilterStatus.addEventListener('change', applyTaskFilters);
taskSort.addEventListener('change', applyTaskFilters);
issueSearch.addEventListener('input', applyIssueFilters);
issueFilterStatus.addEventListener('change', applyIssueFilters);
issueFilterPriority.addEventListener('change', applyIssueFilters);

document.getElementById('task-cancel-button').addEventListener('click', resetTaskForm);
document.getElementById('issue-cancel-button').addEventListener('click', resetIssueForm);

function togglePanels(showDashboard) {
  loginPanel.classList.toggle('hidden', showDashboard);
  dashboardPanel.classList.toggle('hidden', !showDashboard);
}

function showUserBanner() {
  currentUserLabel.textContent = currentUser.username;
  currentRoleLabel.textContent = currentUser.role;
  userBanner.classList.remove('hidden');
  document.querySelectorAll('.admin-only').forEach((el) => el.classList.toggle('hidden', currentUser.role !== 'ADMIN'));
}

function hideUserBanner() {
  userBanner.classList.add('hidden');
}

async function initializeDashboard() {
  clearMessage(taskMessage);
  clearMessage(issueMessage);
  clearMessage(projectMessage);
  clearMessage(userMessage);
  await Promise.all([loadTasks(), loadProjects(), loadUsers(), loadIssues()]);
  switchSection('tasks-section');
}

function switchSection(panelId) {
  sectionPanels.forEach((panel) => panel.classList.toggle('hidden', panel.id !== panelId));
  tabButtons.forEach((button) => button.classList.toggle('active', button.dataset.panel === panelId));
}

async function loadTasks() {
  try {
    taskCache = await apiFetch(`/api/tasks/user/${currentUser.id}`);
    applyTaskFilters();
  } catch (error) {
    showMessage(taskMessage, error.message || 'Unable to load tasks.', 'error');
  }
}

async function loadProjects() {
  try {
    projectCache = await apiFetch('/api/projects');
    renderProjectTable(projectCache);
    populateProjectOptions();
  } catch (error) {
    showMessage(projectMessage, error.message || 'Unable to load projects.', 'error');
  }
}

async function loadUsers() {
  try {
    userCache = await apiFetch('/api/users');
    renderUserTable(userCache);
    populateAssigneeOptions();
  } catch (error) {
    showMessage(userMessage, error.message || 'Unable to load users.', 'error');
  }
}

async function loadIssues() {
  try {
    issueCache = await apiFetch('/api/issues');
    applyIssueFilters();
  } catch (error) {
    showMessage(issueMessage, error.message || 'Unable to load issues.', 'error');
  }
}

function populateProjectOptions() {
  issueProjectInput.innerHTML = '<option value="">Select a project</option>';
  projectCache.forEach((project) => {
    issueProjectInput.innerHTML += `<option value="${project.id}">${escapeHtml(project.name)}</option>`;
  });
}

function populateAssigneeOptions() {
  issueAssigneeInput.innerHTML = '<option value="">Select assignee</option>';
  userCache.forEach((user) => {
    issueAssigneeInput.innerHTML += `<option value="${user.id}">${escapeHtml(user.username)} (${escapeHtml(user.role)})</option>`;
  });
}

function applyTaskFilters() {
  const normalizedSearch = taskSearch.value.trim().toLowerCase();
  const status = taskFilterStatus.value;

  const filtered = taskCache.filter((task) => {
    const matchesStatus = status === 'all' || task.status === status;
    const matchesSearch = normalizedSearch === '' ||
      task.title.toLowerCase().includes(normalizedSearch) ||
      task.description.toLowerCase().includes(normalizedSearch) ||
      (task.category || '').toLowerCase().includes(normalizedSearch);
    return matchesStatus && matchesSearch;
  });

  const sorted = sortTasks(filtered);
  updateTaskSummary(sorted);
  renderTaskTable(sorted);
}

function sortTasks(tasks) {
  return [...tasks].sort((a, b) => {
    if (taskSort.value === 'oldest') return a.id - b.id;
    if (taskSort.value === 'title') return a.title.localeCompare(b.title);
    if (taskSort.value === 'priority') return a.priority.localeCompare(b.priority);
    return b.id - a.id;
  });
}

function updateTaskSummary(filteredTasks) {
  const total = taskCache.length;
  const completed = taskCache.filter((task) => task.status === 'DONE').length;
  const pending = total - completed;
  taskSummary.textContent = `${total} tasks · ${completed} done · ${pending} open · showing ${filteredTasks.length}`;
}

function applyIssueFilters() {
  const normalizedSearch = issueSearch.value.trim().toLowerCase();
  const status = issueFilterStatus.value;
  const priority = issueFilterPriority.value;

  const filtered = issueCache.filter((issue) => {
    const matchesStatus = status === 'all' || issue.status === status;
    const matchesPriority = priority === 'all' || issue.priority === priority;
    const matchesSearch = normalizedSearch === '' ||
      issue.title.toLowerCase().includes(normalizedSearch) ||
      issue.description.toLowerCase().includes(normalizedSearch) ||
      issue.projectName.toLowerCase().includes(normalizedSearch) ||
      issue.assigneeUsername.toLowerCase().includes(normalizedSearch);
    return matchesStatus && matchesPriority && matchesSearch;
  });

  issueSummary.textContent = `${filtered.length} issues loaded`;
  renderIssueTable(filtered);
}

function renderTaskTable(tasks = []) {
  taskTableBody.innerHTML = '';

  if (!Array.isArray(tasks) || tasks.length === 0) {
    taskTableBody.innerHTML = '<tr><td colspan="7" class="empty-row">No tasks yet. Create one to get started.</td></tr>';
    return;
  }

  tasks.forEach((task) => {
    const actionLabel = task.status === 'DONE' ? 'Mark To Do' : 'Mark Done';
    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${escapeHtml(task.id)}</td>
      <td>${escapeHtml(task.title)}</td>
      <td>${renderStatus(task.status)}</td>
      <td>${escapeHtml(task.priority)}</td>
      <td>${escapeHtml(task.category)}</td>
      <td>${escapeHtml(task.dueDate || '—')}</td>
      <td>
        <div class="action-group">
          <button class="btn btn-secondary" data-action="edit" data-id="${task.id}">Edit</button>
          <button class="btn btn-secondary" data-action="update" data-id="${task.id}">${actionLabel}</button>
          <button class="btn btn-secondary" data-action="delete" data-id="${task.id}">Delete</button>
        </div>
      </td>
    `;
    taskTableBody.appendChild(row);
  });
}

function renderIssueTable(issues = []) {
  issueTableBody.innerHTML = '';

  if (!Array.isArray(issues) || issues.length === 0) {
    issueTableBody.innerHTML = '<tr><td colspan="8" class="empty-row">No issues yet. Create one to start tracking work.</td></tr>';
    return;
  }

  issues.forEach((issue) => {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${escapeHtml(issue.id)}</td>
      <td>${escapeHtml(issue.title)}</td>
      <td>${renderStatus(issue.status)}</td>
      <td>${escapeHtml(issue.priority)}</td>
      <td>${escapeHtml(issue.projectName)}</td>
      <td>${escapeHtml(issue.assigneeUsername)}</td>
      <td>${escapeHtml(issue.dueDate || '—')}</td>
      <td>
        <div class="action-group">
          <button class="btn btn-secondary" data-action="details" data-id="${issue.id}">Details</button>
          <button class="btn btn-secondary" data-action="edit" data-id="${issue.id}">Edit</button>
          <button class="btn btn-secondary" data-action="delete" data-id="${issue.id}">Delete</button>
        </div>
      </td>
    `;
    issueTableBody.appendChild(row);

    const detailsRow = document.createElement('tr');
    detailsRow.classList.add('issue-details', 'hidden');
    detailsRow.innerHTML = `
      <td colspan="8">
        <strong>Description:</strong> ${escapeHtml(issue.description)}<br />
        <strong>Created:</strong> ${escapeHtml(issue.createdAt ? issue.createdAt.split('T')[0] : 'N/A')}<br />
        <strong>Last updated:</strong> ${escapeHtml(issue.updatedAt ? issue.updatedAt.split('T')[0] : 'N/A')}
      </td>
    `;
    issueTableBody.appendChild(detailsRow);
  });
}

function renderProjectTable(projects = []) {
  projectTableBody.innerHTML = '';

  if (!Array.isArray(projects) || projects.length === 0) {
    projectTableBody.innerHTML = '<tr><td colspan="4" class="empty-row">No projects yet. Create a new project to begin.</td></tr>';
    return;
  }

  projects.forEach((project) => {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${escapeHtml(project.id)}</td>
      <td>${escapeHtml(project.name)}</td>
      <td>${escapeHtml(project.description || '—')}</td>
      <td>${escapeHtml(project.createdAt ? project.createdAt.split('T')[0] : '—')}</td>
    `;
    projectTableBody.appendChild(row);
  });
}

function renderUserTable(users = []) {
  userTableBody.innerHTML = '';

  if (!Array.isArray(users) || users.length === 0) {
    userTableBody.innerHTML = '<tr><td colspan="3" class="empty-row">No users found.</td></tr>';
    return;
  }

  users.forEach((user) => {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${escapeHtml(user.id)}</td>
      <td>${escapeHtml(user.username)}</td>
      <td>${escapeHtml(user.role)}</td>
    `;
    userTableBody.appendChild(row);
  });
}

function escapeHtml(value) {
  if (value == null) return '';
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function clearMessage(element) {
  element.textContent = '';
  element.classList.remove('error', 'success');
}

function showMessage(element, text, type = '') {
  element.textContent = text;
  element.classList.remove('error', 'success');
  if (type) element.classList.add(type);
}

function renderStatus(status) {
  const normalized = String(status || 'TODO').toUpperCase();
  const label = normalized === 'DONE' ? 'Done' : normalized === 'IN_PROGRESS' ? 'In Progress' : 'To Do';
  const className = normalized === 'DONE' ? 'status-completed' : 'status-pending';
  return `<span class="status-pill ${className}">${label}</span>`;
}

async function apiFetch(path, options = {}) {
  const response = await fetch(`${baseUrl}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });

  if (!response.ok) {
    let message = 'Request failed.';
    try {
      const errorData = await response.json();
      message = errorData.error || errorData.message || message;
    } catch (_) {
      const text = await response.text();
      if (text) message = text;
    }
    throw new Error(message);
  }

  if (response.status === 204) return null;
  return response.json();
}
