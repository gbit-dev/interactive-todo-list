// State management
let tasks = [];
let currentFilter = 'all';

// DOM Elements
const form = document.getElementById('todo-form');
const input = document.getElementById('todo-input');
const todoList = document.getElementById('todo-list');
const taskCounter = document.getElementById('task-counter');
const filterBtns = document.querySelectorAll('.filter-btn');
const clearCompletedBtn = document.getElementById('clear-completed');

// SVG Icon for Delete Button
const deleteIcon = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>`;

// Initialize the app
function init() {
    // Load tasks from LocalStorage
    const savedTasks = localStorage.getItem('premium_tasks');
    if (savedTasks) {
        tasks = JSON.parse(savedTasks);
    }
    
    render();
    
    // Focus input on load
    input.focus();
}

// Save tasks to LocalStorage
function saveTasks() {
    localStorage.setItem('premium_tasks', JSON.stringify(tasks));
}

// Add a new task
function addTask(text) {
    const newTask = {
        id: Date.now().toString(),
        text: text,
        completed: false
    };
    tasks.unshift(newTask); // Add to top of list
    saveTasks();
    render();
}

// Toggle task completion status
function toggleTask(id) {
    tasks = tasks.map(task => {
        if (task.id === id) {
            return { ...task, completed: !task.completed };
        }
        return task;
    });
    saveTasks();
    render();
}

// Delete a task
function deleteTask(id) {
    // Optionally add a fade-out animation class here before removing
    tasks = tasks.filter(task => task.id !== id);
    saveTasks();
    render();
}

// Clear all completed tasks
function clearCompleted() {
    tasks = tasks.filter(task => !task.completed);
    saveTasks();
    render();
}

// Render the UI
function render() {
    // Filter tasks
    let filteredTasks = tasks;
    if (currentFilter === 'active') {
        filteredTasks = tasks.filter(task => !task.completed);
    } else if (currentFilter === 'completed') {
        filteredTasks = tasks.filter(task => task.completed);
    }

    // Clear current list
    todoList.innerHTML = '';

    // Render tasks
    filteredTasks.forEach(task => {
        const li = document.createElement('li');
        li.className = `todo-item ${task.completed ? 'completed' : ''}`;
        
        li.innerHTML = `
            <div class="checkbox-custom" onclick="toggleTask('${task.id}')"></div>
            <span class="task-text">${escapeHTML(task.text)}</span>
            <button class="delete-btn" onclick="deleteTask('${task.id}')">${deleteIcon}</button>
        `;
        
        todoList.appendChild(li);
    });

    // Update Counter
    const activeTasks = tasks.filter(t => !t.completed).length;
    taskCounter.innerText = `You have ${activeTasks} task${activeTasks !== 1 ? 's' : ''} today`;
}

// Utility: Prevent XSS attacks from user input
function escapeHTML(str) {
    const div = document.createElement('div');
    div.innerText = str;
    return div.innerHTML;
}

// --- Event Listeners ---

// Form submission
form.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = input.value.trim();
    if (text !== '') {
        addTask(text);
        input.value = '';
    }
});

// Filter buttons
filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        // Update active class
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        
        // Update filter state and re-render
        currentFilter = btn.dataset.filter;
        render();
    });
});

// Clear completed
clearCompletedBtn.addEventListener('click', clearCompleted);

// Boot up
init();
