const storageKey = 'taskTodoAppTasks';

const taskForm = document.getElementById('taskForm');
const taskTitle = document.getElementById('taskTitle');
const taskDue = document.getElementById('taskDue');
const taskPriority = document.getElementById('taskPriority');
const taskIdInput = document.getElementById('taskId');
const submitButton = document.getElementById('submitButton');
const resetButton = document.getElementById('resetButton');
const taskList = document.getElementById('taskList');
const taskFilter = document.getElementById('taskFilter');
const taskSort = document.getElementById('taskSort');
const totalCount = document.getElementById('totalCount');
const pendingCount = document.getElementById('pendingCount');
const completedCount = document.getElementById('completedCount');
const darkModeToggle = document.getElementById('darkModeToggle');
const exportCsvButton = document.getElementById('exportCsv');

let tasks = [];

function saveTasks() {
  localStorage.setItem(storageKey, JSON.stringify(tasks));
}

function loadTasks() {
  const saved = localStorage.getItem(storageKey);
  tasks = saved ? JSON.parse(saved) : [];
}

function renderTasks() {
  const filtered = tasks.filter((task) => {
    if (taskFilter.value === 'pending') return !task.completed;
    if (taskFilter.value === 'completed') return task.completed;
    return true;
  });

  const sorted = [...filtered].sort((a, b) => {
    switch (taskSort.value) {
      case 'createdAsc':
        return a.createdAt - b.createdAt;
      case 'createdDesc':
        return b.createdAt - a.createdAt;
      case 'dueAsc':
        return (a.due ? new Date(a.due) : Infinity) - (b.due ? new Date(b.due) : Infinity);
      case 'dueDesc':
        return (b.due ? new Date(b.due) : -Infinity) - (a.due ? new Date(a.due) : -Infinity);
      case 'priorityAsc':
        return priorityValue(a.priority) - priorityValue(b.priority);
      case 'priorityDesc':
        return priorityValue(b.priority) - priorityValue(a.priority);
      default:
        return b.createdAt - a.createdAt;
    }
  });

  taskList.innerHTML = '';

  if (sorted.length === 0) {
    taskList.innerHTML = '<li class="empty-state">No tasks match your filter yet.</li>';
  }

  sorted.forEach((task) => {
    const item = document.createElement('li');
    item.className = `task-item ${task.completed ? 'complete' : ''}`;

    const check = document.createElement('input');
    check.type = 'checkbox';
    check.checked = task.completed;
    check.addEventListener('change', () => toggleTaskCompleted(task.id));

    const content = document.createElement('div');
    const title = document.createElement('h3');
    title.textContent = task.title;
    if (task.completed) title.style.textDecoration = 'line-through';

    const meta = document.createElement('p');
    meta.className = 'task-meta';
    meta.textContent = `Priority: ${task.priority} • Due: ${task.due ? new Date(task.due).toLocaleDateString() : 'No date'} • Created: ${new Date(task.createdAt).toLocaleString()}`;

    content.appendChild(title);
    content.appendChild(meta);

    const actions = document.createElement('div');
    actions.className = 'task-actions';

    const editBtn = document.createElement('button');
    editBtn.textContent = 'Edit';
    editBtn.type = 'button';
    editBtn.className = 'secondary';
    editBtn.addEventListener('click', () => startEditTask(task.id));

    const deleteBtn = document.createElement('button');
    deleteBtn.textContent = 'Delete';
    deleteBtn.type = 'button';
    deleteBtn.className = 'secondary';
    deleteBtn.style.backgroundColor = '#ef4444';
    deleteBtn.addEventListener('click', () => deleteTask(task.id));

    const badge = document.createElement('span');
    badge.className = `badge priority-${task.priority}`;
    badge.textContent = task.priority;

    actions.appendChild(editBtn);
    actions.appendChild(deleteBtn);
    actions.appendChild(badge);

    item.appendChild(check);
    item.appendChild(content);
    item.appendChild(actions);

    taskList.appendChild(item);
  });

  updateStats();
}

function priorityValue(priority) {
  if (priority === 'High') return 3;
  if (priority === 'Medium') return 2;
  return 1;
}

function updateStats() {
  const total = tasks.length;
  const completed = tasks.filter((t) => t.completed).length;
  const pending = total - completed;

  totalCount.textContent = total;
  completedCount.textContent = completed;
  pendingCount.textContent = pending;
}

function resetForm() {
  taskTitle.value = '';
  taskDue.value = '';
  taskPriority.value = 'Medium';
  taskIdInput.value = '';
  submitButton.textContent = 'Add Task';
}

function startEditTask(id) {
  const target = tasks.find((t) => t.id === id);
  if (!target) return;

  taskTitle.value = target.title;
  taskDue.value = target.due || '';
  taskPriority.value = target.priority;
  taskIdInput.value = target.id;
  submitButton.textContent = 'Update Task';
  taskTitle.focus();
}

function deleteTask(id) {
  tasks = tasks.filter((task) => task.id !== id);
  saveTasks();
  renderTasks();
}

function toggleTaskCompleted(id) {
  const task = tasks.find((t) => t.id === id);
  if (!task) return;
  task.completed = !task.completed;
  task.updatedAt = Date.now();
  saveTasks();
  renderTasks();
}

function addOrUpdateTask(event) {
  event.preventDefault();

  const value = taskTitle.value.trim();
  if (value.length < 1) return;

  const existingId = taskIdInput.value;

  if (existingId) {
    const index = tasks.findIndex((task) => task.id === existingId);
    if (index >= 0) {
      tasks[index] = {
        ...tasks[index],
        title: value,
        due: taskDue.value || '',
        priority: taskPriority.value,
        updatedAt: Date.now(),
      };
    }
    submitButton.textContent = 'Add Task';
  } else {
    tasks.push({
      id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
      title: value,
      due: taskDue.value || '',
      priority: taskPriority.value,
      completed: false,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    });
  }

  saveTasks();
  resetForm();
  renderTasks();
}

function applySettings() {
  const theme = localStorage.getItem('taskTodoTheme');
  if (theme === 'dark') {
    document.body.classList.add('dark-mode');
    darkModeToggle.checked = true;
  }
}

function toggleDarkMode() {
  if (darkModeToggle.checked) {
    document.body.classList.add('dark-mode');
    localStorage.setItem('taskTodoTheme', 'dark');
  } else {
    document.body.classList.remove('dark-mode');
    localStorage.setItem('taskTodoTheme', 'light');
  }
}

function exportTasksToCSV() {
  if (tasks.length === 0) {
    alert('No tasks to export.');
    return;
  }

  const csvRows = [
    ['Title', 'Due Date', 'Priority', 'Completed', 'Created At', 'Updated At'],
    ...tasks.map((task) => [
      `"${task.title.replace(/"/g, '""')}"`,
      task.due || '',
      task.priority,
      task.completed ? 'Yes' : 'No',
      new Date(task.createdAt).toLocaleString(),
      new Date(task.updatedAt).toLocaleString(),
    ]),
  ];

  const csvContent = csvRows.map((row) => row.join(',')).join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = `task-list-${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
  URL.revokeObjectURL(link.href);
}

// events

taskForm.addEventListener('submit', addOrUpdateTask);
resetButton.addEventListener('click', resetForm);
taskFilter.addEventListener('change', renderTasks);
taskSort.addEventListener('change', renderTasks);
darkModeToggle.addEventListener('change', toggleDarkMode);
exportCsvButton.addEventListener('click', exportTasksToCSV);

loadTasks();
applySettings();
renderTasks();
