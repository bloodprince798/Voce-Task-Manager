// ===== MOBILE OPTIMIZED TASK MANAGER =====

// DOM Elements
const taskInput = document.getElementById('taskInput');
const addBtn = document.getElementById('addBtn');
const pendingTasks = document.getElementById('pendingTasks');
const completedTasks = document.getElementById('completedTasks');
const micBtn = document.getElementById('micBtn');
const voiceText = document.getElementById('voiceText');
const themeToggle = document.getElementById('themeToggle');
const progressFill = document.getElementById('progressFill');
const progressPercent = document.getElementById('progressPercent');
const taskCount = document.getElementById('taskCount');
const pendingCount = document.getElementById('pendingCount');
const completedCount = document.getElementById('completedCount');
const clearAllBtn = document.getElementById('clearAll');
const mobileMenuBtn = document.getElementById('mobileMenuBtn');
const mobileMenu = document.getElementById('mobileMenu');
const closeMenuBtn = document.getElementById('closeMenu');
const quickButtons = document.querySelectorAll('.quick-btn');
const commandButtons = document.querySelectorAll('.command');

// Audio Elements
const addSound = document.getElementById('addSound');
const deleteSound = document.getElementById('deleteSound');

// Variables
let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
let isListening = false;
let dragStartIndex = null;

// Voice Commands
const voiceCommands = [
    "Add workout", "Add shopping", "Add meeting", 
    "Add study", "Add gym", "Delete shopping", 
    "Clear all", "Complete workout"
];

// ===== INITIALIZATION =====
function init() {
    console.log("Mobile Task Manager Initializing...");
    
    // Load tasks
    renderTasks();
    
    // Setup event listeners
    setupEventListeners();
    
    // Add sample tasks if empty
    if (tasks.length === 0) {
        setTimeout(() => {
            addTask("Tap mic for voice commands");
            addTask("Drag tasks to reorder");
            addTask("Swipe to see completed");
        }, 1000);
    }
    
    // Check touch device
    if ('ontouchstart' in window) {
        document.body.classList.add('touch-device');
    }
    
    console.log("Task Manager Ready!");
}

// ===== EVENT LISTENERS =====
function setupEventListeners() {
    // Add task button
    addBtn.addEventListener('click', () => {
        if (taskInput.value.trim()) {
            addTask(taskInput.value);
        }
    });
    
    // Enter key in input
    taskInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter' && taskInput.value.trim()) {
            addTask(taskInput.value);
        }
    });
    
    // Microphone button
    micBtn.addEventListener('click', simulateVoiceRecognition);
    micBtn.addEventListener('touchstart', (e) => {
        e.preventDefault();
        simulateVoiceRecognition();
    });
    
    // Theme toggle
    themeToggle.addEventListener('click', toggleTheme);
    
    // Clear all button
    clearAllBtn.addEventListener('click', clearAllTasks);
    
    // Mobile menu
    mobileMenuBtn.addEventListener('click', openMobileMenu);
    closeMenuBtn.addEventListener('click', closeMobileMenu);
    
    // Close menu when clicking outside
    document.addEventListener('click', (e) => {
        if (mobileMenu.classList.contains('active') && 
            !mobileMenu.contains(e.target) && 
            e.target !== mobileMenuBtn) {
            closeMobileMenu();
        }
    });
    
    // Quick buttons
    quickButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const command = btn.dataset.command;
            processVoiceCommand(command);
        });
        
        btn.addEventListener('touchstart', (e) => {
            e.preventDefault();
            btn.classList.add('active');
        });
        
        btn.addEventListener('touchend', () => {
            setTimeout(() => btn.classList.remove('active'), 300);
        });
    });
    
    // Command buttons in footer
    commandButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const command = btn.dataset.command;
            processVoiceCommand(command);
        });
    });
    
    // Handle window resize
    window.addEventListener('resize', handleResize);
    
    // Prevent zoom on double tap
    document.addEventListener('dblclick', (e) => {
        if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
        e.preventDefault();
    });
}

// ===== TASK FUNCTIONS =====
function addTask(text) {
    if (!text.trim()) return;
    
    const newTask = {
        id: Date.now() + Math.random(),
        text: text.trim(),
        completed: false,
        createdAt: new Date().toISOString(),
        order: tasks.length
    };
    
    tasks.push(newTask);
    saveTasks();
    renderTasks();
    
    // Clear input
    taskInput.value = '';
    taskInput.focus();
    
    // Show notification
    showNotification(`✅ Added: ${text.trim()}`, 'success');
    
    // Play sound
    if (addSound) {
        addSound.currentTime = 0;
        addSound.play().catch(e => console.log("Audio error:", e));
    }
}

function deleteTask(id) {
    const taskIndex = tasks.findIndex(t => t.id === id);
    if (taskIndex === -1) return;
    
    const taskText = tasks[taskIndex].text;
    tasks.splice(taskIndex, 1);
    saveTasks();
    renderTasks();
    
    showNotification(`🗑️ Deleted: ${taskText}`, 'danger');
    
    if (deleteSound) {
        deleteSound.currentTime = 0;
        deleteSound.play().catch(e => console.log("Audio error:", e));
    }
}

function toggleTask(id) {
    const taskIndex = tasks.findIndex(t => t.id === id);
    if (taskIndex === -1) return;
    
    tasks[taskIndex].completed = !tasks[taskIndex].completed;
    saveTasks();
    renderTasks();
    
    const action = tasks[taskIndex].completed ? 'completed' : 'reopened';
    showNotification(`✅ ${action}: ${tasks[taskIndex].text}`, 'success');
    
    if (addSound) {
        addSound.currentTime = 0;
        addSound.play().catch(e => console.log("Audio error:", e));
    }
}

function clearAllTasks() {
    if (tasks.length === 0) return;
    
    if (confirm("Are you sure you want to delete all tasks?")) {
        tasks = [];
        saveTasks();
        renderTasks();
        showNotification("All tasks cleared!", 'danger');
        
        if (deleteSound) {
            deleteSound.currentTime = 0;
            deleteSound.play().catch(e => console.log("Audio error:", e));
        }
    }
}

function saveTasks() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

// ===== RENDER FUNCTIONS =====
function renderTasks() {
    // Clear containers
    pendingTasks.innerHTML = '';
    completedTasks.innerHTML = '';
    
    // Sort tasks by order
    tasks.sort((a, b) => a.order - b.order);
    
    // Filter tasks
    const pending = tasks.filter(task => !task.completed);
    const completed = tasks.filter(task => task.completed);
    
    // Update counts
    pendingCount.textContent = pending.length;
    completedCount.textContent = completed.length;
    
    // Render pending tasks
    if (pending.length > 0) {
        pending.forEach((task, index) => {
            task.order = index;
            pendingTasks.appendChild(createTaskElement(task, false));
        });
    } else {
        pendingTasks.innerHTML = createEmptyState('pending');
    }
    
    // Render completed tasks
    if (completed.length > 0) {
        completed.forEach((task, index) => {
            completedTasks.appendChild(createTaskElement(task, true));
        });
    } else {
        completedTasks.innerHTML = createEmptyState('completed');
    }
    
    // Update progress
    updateProgress();
}

function createTaskElement(task, isCompleted) {
    const div = document.createElement('div');
    div.className = `task-item ${isCompleted ? 'completed' : ''}`;
    div.dataset.id = task.id;
    div.draggable = true;
    
    div.innerHTML = `
        <div class="task-text">${task.text}</div>
        <div class="task-actions">
            <button class="task-btn complete-btn" title="${isCompleted ? 'Undo' : 'Complete'}">
                <i class="fas ${isCompleted ? 'fa-undo' : 'fa-check'}"></i>
            </button>
            <button class="task-btn delete-btn" title="Delete">
                <i class="fas fa-trash"></i>
            </button>
        </div>
    `;
    
    // Add touch/click events
    const completeBtn = div.querySelector('.complete-btn');
    const deleteBtn = div.querySelector('.delete-btn');
    
    // Complete button
    completeBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleTask(task.id);
    });
    
    // Delete button
    deleteBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        div.style.animation = 'fadeOut 0.3s ease forwards';
        setTimeout(() => deleteTask(task.id), 300);
    });
    
    // Drag and drop for reordering
    setupDragAndDrop(div, task);
    
    // Touch events for mobile
    setupTouchEvents(div);
    
    return div;
}

function createEmptyState(type) {
    const icon = type === 'pending' ? 'fa-clock' : 'fa-check-circle';
    const text = type === 'pending' ? 
        'No pending tasks!' : 
        'No completed tasks yet.';
    
    return `
        <div class="empty-state">
            <i class="fas ${icon}"></i>
            <p>${text}</p>
            ${type === 'pending' ? '<small>Add a task above or use voice commands</small>' : ''}
        </div>
    `;
}

// ===== DRAG AND DROP =====
function setupDragAndDrop(element, task) {
    element.addEventListener('dragstart', (e) => {
        dragStartIndex = tasks.findIndex(t => t.id === task.id);
        element.style.opacity = '0.4';
    });
    
    element.addEventListener('dragover', (e) => {
        e.preventDefault();
    });
    
    element.addEventListener('dragenter', (e) => {
        e.preventDefault();
        if (!element.classList.contains('dragover')) {
            element.classList.add('dragover');
        }
    });
    
    element.addEventListener('dragleave', () => {
        element.classList.remove('dragover');
    });
    
    element.addEventListener('drop', (e) => {
        e.preventDefault();
        element.classList.remove('dragover');
        
        const dragEndIndex = tasks.findIndex(t => t.id === task.id);
        
        if (dragStartIndex !== -1 && dragEndIndex !== -1 && dragStartIndex !== dragEndIndex) {
            // Reorder tasks array
            const [movedTask] = tasks.splice(dragStartIndex, 1);
            tasks.splice(dragEndIndex, 0, movedTask);
            
            // Update order property
            tasks.forEach((t, index) => {
                t.order = index;
            });
            
            saveTasks();
            renderTasks();
        }
    });
    
    element.addEventListener('dragend', () => {
        element.style.opacity = '1';
        document.querySelectorAll('.task-item').forEach(el => {
            el.classList.remove('dragover');
        });
    });
}

// ===== TOUCH EVENTS FOR MOBILE =====
function setupTouchEvents(element) {
    let startX, startY;
    let isSwiping = false;
    
    element.addEventListener('touchstart', (e) => {
        startX = e.touches[0].clientX;
        startY = e.touches[0].clientY;
        isSwiping = false;
    }, { passive: true });
    
    element.addEventListener('touchmove', (e) => {
        if (!startX || !startY) return;
        
        const diffX = e.touches[0].clientX - startX;
        const diffY = e.touches[0].clientY - startY;
        
        // Check if it's a horizontal swipe
        if (Math.abs(diffX) > Math.abs(diffY) && Math.abs(diffX) > 30) {
            isSwiping = true;
            e.preventDefault();
        }
    }, { passive: false });
    
    element.addEventListener('touchend', (e) => {
        if (!startX || !startY) return;
        
        const diffX = e.changedTouches[0].clientX - startX;
        
        if (isSwiping && Math.abs(diffX) > 50) {
            // Swipe left to delete
            if (diffX < 0) {
                element.style.animation = 'fadeOut 0.3s ease forwards';
                setTimeout(() => {
                    const taskId = parseInt(element.dataset.id);
                    deleteTask(taskId);
                }, 300);
            }
            // Swipe right to complete
            else if (diffX > 0) {
                const taskId = parseInt(element.dataset.id);
                toggleTask(taskId);
            }
        }
        
        startX = null;
        startY = null;
        isSwiping = false;
    });
}

// ===== PROGRESS FUNCTIONS =====
function updateProgress() {
    const total = tasks.length;
    const completed = tasks.filter(task => task.completed).length;
    const percent = total > 0 ? Math.round((completed / total) * 100) : 0;
    
    progressFill.style.width = `${percent}%`;
    progressPercent.textContent = `${percent}%`;
    taskCount.textContent = `${completed}/${total} tasks`;
}

// ===== VOICE FUNCTIONS =====
function simulateVoiceRecognition() {
    if (isListening) return;
    
    isListening = true;
    micBtn.classList.add('listening');
    voiceText.textContent = "Listening... Speak now!";
    
    // Animate wave bars
    const bars = document.querySelectorAll('.bar');
    bars.forEach(bar => {
        bar.style.animation = 'wave 0.5s infinite';
    });
    
    // Simulate listening for 2 seconds
    setTimeout(() => {
        isListening = false;
        micBtn.classList.remove('listening');
        
        // Stop animation
        bars.forEach(bar => {
            bar.style.animation = 'none';
        });
        
        // Pick random command
        const randomCommand = voiceCommands[Math.floor(Math.random() * voiceCommands.length)];
        processVoiceCommand(randomCommand);
        
        // Show what was "heard"
        voiceText.innerHTML = `You said: <strong>"${randomCommand}"</strong>`;
        setTimeout(() => {
            voiceText.textContent = 'Tap mic and say: "Add task" or "Delete task"';
        }, 3000);
    }, 2000);
}

function processVoiceCommand(command) {
    console.log("Processing command:", command);
    
    if (command.startsWith('Add ')) {
        const task = command.substring(4);
        addTask(task);
    } 
    else if (command.startsWith('Delete ')) {
        const taskToDelete = command.substring(7);
        const task = tasks.find(t => 
            t.text.toLowerCase().includes(taskToDelete.toLowerCase())
        );
        if (task) {
            deleteTask(task.id);
        } else {
            showNotification(`Task "${taskToDelete}" not found`, 'warning');
        }
    }
    else if (command === 'Clear all') {
        clearAllTasks();
    }
    else if (command.startsWith('Complete ')) {
        const taskToComplete = command.substring(9);
        const task = tasks.find(t => 
            t.text.toLowerCase().includes(taskToComplete.toLowerCase()) && !t.completed
        );
        if (task) {
            toggleTask(task.id);
        }
    }
}

// ===== THEME FUNCTIONS =====
function toggleTheme() {
    document.body.classList.toggle('light-theme');
    const icon = themeToggle.querySelector('i');
    
    if (document.body.classList.contains('light-theme')) {
        icon.classList.remove('fa-moon');
        icon.classList.add('fa-sun');
        localStorage.setItem('theme', 'light');
        showNotification('Switched to light mode', 'info');
    } else {
        icon.classList.remove('fa-sun');
        icon.classList.add('fa-moon');
        localStorage.setItem('theme', 'dark');
        showNotification('Switched to dark mode', 'info');
    }
}

// ===== MOBILE MENU =====
function openMobileMenu() {
    mobileMenu.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeMobileMenu() {
    mobileMenu.classList.remove('active');
    document.body.style.overflow = 'auto';
}

// ===== NOTIFICATIONS =====
function showNotification(message, type = 'info') {
    // Remove existing notifications
    const existing = document.querySelectorAll('.notification');
    existing.forEach(n => n.remove());
    
    // Create notification
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    
    // Icons for different types
    const icons = {
        success: 'fa-check-circle',
        danger: 'fa-exclamation-circle',
        warning: 'fa-exclamation-triangle',
        info: 'fa-info-circle'
    };
    
    notification.innerHTML = `
        <i class="fas ${icons[type] || 'fa-info-circle'}"></i>
        <span>${message}</span>
    `;
    
    // Add styles if not present
    if (!document.querySelector('#notification-styles')) {
        const style = document.createElement('style');
        style.id = 'notification-styles';
        style.textContent = `
            .notification {
                position: fixed;
                top: 20px;
                right: 20px;
                left: 20px;
                background: var(--card-bg);
                color: var(--text);
                padding: 15px 20px;
                border-radius: 12px;
                display: flex;
                align-items: center;
                gap: 12px;
                box-shadow: 0 5px 20px var(--shadow);
                z-index: 1000;
                animation: slideInRight 0.3s ease, fadeOut 0.3s ease 2.5s forwards;
                border-left: 4px solid var(--primary);
            }
            .notification-success { border-left-color: var(--success); }
            .notification-danger { border-left-color: var(--danger); }
            .notification-warning { border-left-color: var(--warning); }
            .notification-info { border-left-color: var(--info); }
            @keyframes slideInRight {
                from { transform: translateX(100%); opacity: 0; }
                to { transform: translateX(0); opacity: 1; }
            }
            @media (max-width: 767px) {
                .notification {
                    top: 10px;
                    right: 10px;
                    left: 10px;
                }
            }
        `;
        document.head.appendChild(style);
    }
    
    document.body.appendChild(notification);
    
    // Remove after 3 seconds
    setTimeout(() => {
        if (notification.parentNode) {
            notification.remove();
        }
    }, 3000);
}

// ===== UTILITY FUNCTIONS =====
function handleResize() {
    // Adjust for mobile/desktop
    if (window.innerWidth >= 768) {
        closeMobileMenu();
    }
}

// ===== START APPLICATION =====
document.addEventListener('DOMContentLoaded', init);

// Load saved theme
const savedTheme = localStorage.getItem('theme');
if (savedTheme === 'light') {
    document.body.classList.add('light-theme');
    themeToggle.querySelector('i').classList.replace('fa-moon', 'fa-sun');
}