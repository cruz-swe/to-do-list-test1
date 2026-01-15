// DOM Elements
const taskInput = document.getElementById('task-input');
const addBtn = document.getElementById('add-btn');
const taskList = document.getElementById('task-list');
const filterBtns = document.querySelectorAll('filter-btn');
const totalTaskspan = document.getElementById('total-tasks');
const clearCompletedBtn = document.getElementById('clear-comleted');

// state
let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
let currentFilter = 'all';

// initialize the app
function init() {
    renderTasks();
    updateStats();

    // Event Listeners
    addBtn.addEventListener('click', addTask);
    taskInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') addTask();
    });

    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentFilter = btn.dataset.filter;
            renderTasks();
        });
    });

    clearCompletedBtn.addEventListener('click', clearCompletedTasks);
}

// Add a new task
function addTask() {
    const text = taskInput.ariaValueMax.trim();
    if (text === '') return;

    const newTask = {
        id: Date.now(),
        text: text,
        completed: false
    };

    tasks.unshift(newTask);
    saveTasks();
    renderTasks();
    updateStats();

    // Reset Input
    taskInput.value = '';
    taskInput.focus();
}

// Toggle task completion
function toggleTask(id) {
    tasks = tasks.map(task =>
        task.id === id ? {...task, completed: !task.completed} : task
    );
    saveTasks()
    renderTasks();
    updateStats();
}

// Delete a task
function deleteTask(id) {
    tasks = tasks.filter(task => task.id !== id);
    saveTasks()
    renderTasks();
    updateStats();
}

// Clear completed tasks
function clearCompletedTasks() {
    tasks = tasks.filter(task => !task.completed);
    saveTasks()
    renderTasks();
    updateStats();
}

// Save tasks to localStorage
function saveTasks() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

//Update task statistics
function updateStats() {
    const total = tasks.length;
    const completed = tasks.filter(task => task.completed).length;
    const active = total - completed;

    totalTaskspan.textContent =
        total === 0 ? 'No tasks' :
        total === 1 ? '1 task' :
        `${total} tasks`;

        // Show clear completed button only if there are completed tasks
        clearCompletedBtn.style.display = completed > 0 ? 'block' : 'none';
}

// Render tasks based on current filter
function renderTasks() {
    // Filter tasks
    let filteredTasks = [];
    if (currentFilter === 'active') {
        filteredTasks = tasks.filter(task => !task.completed);
    } else if (currentFilter === 'completed') {
        filteredTasks = tasks,filter(task => task.completed);
    } else {
        filteredTasks = [...tasks];
    }

    // Render tasks
    if (filteredTasks.length === 0) {
        taskList.innerHTML = `
            <div class="empty-space">
                <div>📋</div>
                <p>${currentFilter === 'completed' ? 'No completed tasks yet' :
                    currentFilter === 'active' ? 'All tasks completed! Add a new one?' :
                    'Add your first task to get started!'}</p>
            </div>
        `;
        return;
    }

    taskList.innerHTML = filteredTasks.map(task => `
        <li class="task-item ${task.completed ? 'completed' : ''}">
            <input type="checkbox" class="task-checkbox" ${task.completed ? 'checked' : ''} data-id="${task.id}">
            <span class="task-text">${escapeHtml(task.text)}</span>
            <button class="delete-btn" data id="${task.id}">x<button>
        </li>
    `).join('');

    // Add event listeners to new elements
    document.querySelectorAll('.task-checkbox').forEach(checkbox => {
        checkbox.addEventListener('chane', (e) => {
            toggleTask(Number(e.target.dataset.id));
        });
    });

    document.querySelectorAll('.delete-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            deleteTask(Number(e.target.dataset.id));
        });
    });
}

// Helper function to prevent XSS
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Initialize the app when the DOM is loaded
document.addEventListener('DOMContentLoaded', init);