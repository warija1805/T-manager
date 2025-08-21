document.addEventListener('DOMContentLoaded', function() {
    // DOM Elements
    const taskInput = document.getElementById('taskInput');
    const categorySelect = document.getElementById('categorySelect');
    const dueDate = document.getElementById('dueDate');
    const addTaskBtn = document.getElementById('addTaskBtn');
    const tasksContainer = document.getElementById('tasksContainer');
    const filterButtons = document.querySelectorAll('.filter-btn');
    const comet = document.getElementById('comet');
    
    // Set today's date as default for the date picker
    const today = new Date().toISOString().split('T')[0];
    dueDate.value = today;
    
    // Load tasks from localStorage
    let tasks = JSON.parse(localStorage.getItem('cosmicTasks')) || [];
    
    // Initialize the app
    function init() {
        renderTasks();
        setupEventListeners();
        createRandomComet();
    }
    
    // Set up event listeners
    function setupEventListeners() {
        addTaskBtn.addEventListener('click', addTask);
        
        // Add task on Enter key press
        taskInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                addTask();
            }
        });
        
        // Filter buttons event listeners
        filterButtons.forEach(button => {
            button.addEventListener('click', function() {
                // Update active state
                filterButtons.forEach(btn => btn.classList.remove('active'));
                this.classList.add('active');
                
                // Filter tasks
                const filter = this.getAttribute('data-filter');
                renderTasks(filter);
            });
        });
        
        // Animate comet on click
        document.addEventListener('click', function() {
            createRandomComet();
        });
    }
    
    // Create random comet animation
    function createRandomComet() {
        const delay = Math.random() * 15000;
        const duration = 5 + Math.random() * 10;
        const startX = Math.random() * window.innerWidth;
        const startY = Math.random() * 100;
        
        comet.style.left = `${startX}px`;
        comet.style.top = `${startY}px`;
        comet.style.animation = `cometFly ${duration}s linear ${delay}ms`;
    }
    
    // Add a new task
    function addTask() {
        const taskName = taskInput.value.trim();
        const category = categorySelect.value;
        const due = dueDate.value;
        
        if (taskName === '') {
            // Shake animation for empty input
            taskInput.style.animation = 'shake 0.5s';
            setTimeout(() => {
                taskInput.style.animation = '';
            }, 500);
            return;
        }
        
        // Create task object
        const task = {
            id: Date.now(),
            name: taskName,
            category: category,
            dueDate: due,
            completed: false,
            createdAt: new Date()
        };
        
        // Add to tasks array
        tasks.push(task);
        
        // Save to localStorage
        saveTasks();
        
        // Render the new task
        renderTask(task);
        
        // Clear input
        taskInput.value = '';
        taskInput.focus();
        
        // Show confirmation animation
        addTaskBtn.innerHTML = '<i class="fas fa-check"></i> Task Launched!';
        addTaskBtn.style.background = 'linear-gradient(135deg, var(--neon-green) 0%, var(--neon-blue) 100%)';
        setTimeout(() => {
            addTaskBtn.innerHTML = '<i class="fas fa-plus"></i> Launch Task';
            addTaskBtn.style.background = 'linear-gradient(135deg, var(--neon-blue) 0%, var(--neon-purple) 100%)';
        }, 1500);
        
        // Create a comet to celebrate new task
        createRandomComet();
    }
    
    // Render all tasks with optional filtering
    function renderTasks(filter = 'all') {
        tasksContainer.innerHTML = '';
        
        let filteredTasks = tasks;
        
        if (filter !== 'all') {
            if (filter === 'completed') {
                filteredTasks = tasks.filter(task => task.completed);
            } else {
                filteredTasks = tasks.filter(task => task.category === filter);
            }
        }
        
        if (filteredTasks.length === 0) {
            tasksContainer.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-rocket"></i>
                    <p>No missions found. ${filter === 'completed' ? 'Complete some tasks to see them here!' : 'Launch a new mission to get started!'}</p>
                </div>
            `;
            return;
        }
        
        // Sort tasks: incomplete first, then by due date
        filteredTasks.sort((a, b) => {
            if (a.completed !== b.completed) {
                return a.completed ? 1 : -1;
            }
            return new Date(a.dueDate) - new Date(b.dueDate);
        });
        
        filteredTasks.forEach(task => renderTask(task));
    }
    
    // Render a single task
    function renderTask(task) {
        const taskElement = document.createElement('div');
        taskElement.className = `task-card ${task.category} ${task.completed ? 'completed' : ''}`;
        taskElement.setAttribute('data-id', task.id);
        
        const dueDate = new Date(task.dueDate);
        const formattedDate = dueDate.toLocaleDateString('en-US', {
            weekday: 'short',
            month: 'short',
            day: 'numeric'
        });
        
        // Calculate if task is overdue
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const isOverdue = dueDate < today && !task.completed;
        
        taskElement.innerHTML = `
            <div class="task-header">
                <span class="task-name">${task.name}</span>
                <span class="task-category">${task.category}</span>
            </div>
            <div class="task-due ${isOverdue ? 'overdue' : ''}">
                <i class="fas fa-calendar-alt"></i>
                Due: ${formattedDate}
                ${isOverdue ? '<span style="color: var(--neon-red); margin-left: 10px;">(Overdue)</span>' : ''}
            </div>
            <div class="task-actions">
                <label class="complete-checkbox">
                    <input type="checkbox" ${task.completed ? 'checked' : ''}>
                    <span>Complete</span>
                </label>
                <button class="delete-btn">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        `;
        
        // Add event listeners for the task
        const checkbox = taskElement.querySelector('input[type="checkbox"]');
        checkbox.addEventListener('change', () => toggleTaskComplete(task.id));
        
        const deleteBtn = taskElement.querySelector('.delete-btn');
        deleteBtn.addEventListener('click', () => deleteTask(task.id));
        
        tasksContainer.appendChild(taskElement);
    }
    
    // Toggle task completion status
    function toggleTaskComplete(taskId) {
        tasks = tasks.map(task => {
            if (task.id === taskId) {
                return {...task, completed: !task.completed};
            }
            return task;
        });
        
        saveTasks();
        
        // Get the active filter and re-render
        const activeFilter = document.querySelector('.filter-btn.active').getAttribute('data-filter');
        renderTasks(activeFilter);
        
        // Create a comet for completed task
        if (tasks.find(task => task.id === taskId).completed) {
            createRandomComet();
        }
    }
    
    // Delete a task
    function deleteTask(taskId) {
        const taskElement = document.querySelector(`.task-card[data-id="${taskId}"]`);
        
        // Add fade-out animation
        taskElement.classList.add('fade-out');
        
        // Remove from array after animation completes
        setTimeout(() => {
            tasks = tasks.filter(task => task.id !== taskId);
            saveTasks();
            
            // Get the active filter and re-render
            const activeFilter = document.querySelector('.filter-btn.active').getAttribute('data-filter');
            renderTasks(activeFilter);
        }, 500);
    }
    
    // Save tasks to localStorage
    function saveTasks() {
        localStorage.setItem('cosmicTasks', JSON.stringify(tasks));
    }
    
    // Initialize the app
    init();
});

// Add shake animation for invalid input
const style = document.createElement('style');
style.textContent = `
    @keyframes shake {
        0%, 100% { transform: translateX(0); }
        25% { transform: translateX(-5px); }
        75% { transform: translateX(5px); }
    }
`;
document.head.appendChild(style);