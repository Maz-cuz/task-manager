// Your tasks array
let tasks = [];

const API_URL = 'https://task-manager-api.onrender.com/api/tasks';

// DOM elements
const taskInput = document.getElementById('taskInput');
const dueDateInput = document.getElementById('dueDateInput');
const categorySelect = document.getElementById('categorySelect');
const addBtn = document.getElementById('addBtn');
const taskList = document.getElementById('taskList');
const filterBtns = document.querySelectorAll('.filter-btn');

// Current filters
let currentFilter = 'all'; // all, pending, completed, Work, Personal, Shopping

// Load from localStorage
function loadTasks() {
  const saved = localStorage.getItem('tasks');
  if (saved) {
    tasks = JSON.parse(saved);
  }
  renderTasks();
}

// Save to localStorage
function saveTasks() {
  localStorage.setItem('tasks', JSON.stringify(tasks));
}

// Add a new task with due date and category
function addTask() {
  const text = taskInput.value.trim();
  if (text === '') {
    alert('Please enter a task');
    return;
  }
  
  const dueDate = dueDateInput.value || null;
  const category = categorySelect.value;
  
  const newTask = {
    id: Date.now(),
    text: text,
    completed: false,
    dueDate: dueDate,
    category: category,
    createdAt: new Date().toISOString()
  };
  
  tasks.push(newTask);
  taskInput.value = '';
  dueDateInput.value = '';
  categorySelect.value = 'Work';
  saveTasks();
  renderTasks();
}

// Toggle completion
function toggleTask(id) {
  const task = tasks.find(t => t.id === id);
  if (task) {
    task.completed = !task.completed;
    saveTasks();
    renderTasks();
  }
}

// Delete task
function deleteTask(id) {
  tasks = tasks.filter(t => t.id !== id);
  saveTasks();
  renderTasks();
}

// Check if a due date is overdue (today or earlier, and not completed)
function isOverdue(dueDate, completed) {
  if (completed || !dueDate) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = new Date(dueDate);
  return due < today;
}

// Format date nicely
function formatDate(dateString) {
  if (!dateString) return '';
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

// Get filtered tasks based on currentFilter
function getFilteredTasks() {
  if (currentFilter === 'completed') {
    return tasks.filter(t => t.completed === true);
  } else if (currentFilter === 'pending') {
    return tasks.filter(t => t.completed === false);
  } else if (currentFilter === 'Work' || currentFilter === 'Personal' || currentFilter === 'Shopping') {
    return tasks.filter(t => t.category === currentFilter);
  } else {
    return tasks; // 'all'
  }
}

// Escape HTML to prevent XSS attacks
function escapeHtml(str) {
  if (!str) return '';
  return str.replace(/[&<>]/g, function(m) {
    if (m === '&') return '&amp;';
    if (m === '<') return '&lt;';
    if (m === '>') return '&gt;';
    return m;
  });
}

// Get category emoji
function getCategoryEmoji(category) {
  if (category === 'Work') return '💼';
  if (category === 'Personal') return '🏠';
  if (category === 'Shopping') return '🛒';
  return '📌';
}

// Render tasks
function renderTasks() {
  const filtered = getFilteredTasks();
  
  if (filtered.length === 0) {
    taskList.innerHTML = '<li style="text-align:center; color:#888;">No tasks found</li>';
    return;
  }
  
  taskList.innerHTML = filtered.map(task => {
    const overdue = isOverdue(task.dueDate, task.completed);
    const categoryEmoji = getCategoryEmoji(task.category);
    
    return `
      <li class="task-item ${task.completed ? 'completed' : ''}">
        <div class="task-content">
          <div class="task-text" onclick="toggleTask(${task.id})">
            ${escapeHtml(task.text)}
          </div>
          <div class="task-meta">
            <span class="task-category">${categoryEmoji} ${task.category}</span>
            ${task.dueDate ? `
              <span class="task-due ${overdue ? 'overdue' : ''}">
                📅 ${formatDate(task.dueDate)} ${overdue ? '⚠️ Overdue' : ''}
              </span>
            ` : ''}
          </div>
        </div>
        <button class="delete-btn" onclick="deleteTask(${task.id})">Delete</button>
      </li>
    `;
  }).join('');
}

// Handle filter button clicks
filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentFilter = btn.getAttribute('data-filter');
    renderTasks();
  });
});

// Event listeners
addBtn.addEventListener('click', addTask);
taskInput.addEventListener('keypress', (e) => {
  if (e.key === 'Enter') addTask();
});

// Start the app
loadTasks();