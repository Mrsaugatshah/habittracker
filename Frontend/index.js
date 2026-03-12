// Habit Tracker Application
class HabitTracker {
    constructor() {
        this.habits = [];
        this.checklist = [];
        this.routines = {
            morning: [],
            evening: []
        };
        this.currentDate = new Date();
        this.editingId = null;
        
        this.init();
    }

    init() {
        this.loadData();
        this.setupEventListeners();
        this.updateDate();
        this.render();
    }

    loadData() {
        const savedData = localStorage.getItem('habitTracker');
        if (savedData) {
            const data = JSON.parse(savedData);
            this.habits = data.habits || [];
            this.checklist = data.checklist || this.generateChecklist();
            this.routines = data.routines || { morning: [], evening: [] };
        } else {
            // Default data
            this.habits = [
                {
                    id: '1',
                    name: 'Reading',
                    labels: [
                        { type: 'area', value: 'Learning', class: 'tag-learning' },
                        { type: 'time', value: '30 min', class: 'tag-time' },
                        { type: 'difficulty', value: 'Easy', class: 'tag-easy' }
                    ],
                    routine: 'evening'
                },
                {
                    id: '2',
                    name: 'Cold shower',
                    labels: [
                        { type: 'area', value: 'Fitness', class: 'tag-fitness' },
                        { type: 'difficulty', value: 'Miiim', class: 'tag-medium' },
                        { type: 'time', value: '20 min', class: 'tag-time' },
                        { type: 'custom', value: 'Health', class: 'tag-health' }
                    ],
                    routine: 'morning'
                },
                {
                    id: '3',
                    name: 'Workout',
                    labels: [
                        { type: 'area', value: 'Fitness', class: 'tag-fitness' },
                        { type: 'difficulty', value: 'Medium', class: 'tag-medium' },
                        { type: 'time', value: '45 min', class: 'tag-time' },
                        { type: 'difficulty', value: 'Hard', class: 'tag-hard' }
                    ],
                    routine: 'morning'
                },
                {
                    id: '4',
                    name: 'Healthy eating',
                    labels: [
                        { type: 'custom', value: 'Health', class: 'tag-health' },
                        { type: 'time', value: '20 min', class: 'tag-time' }
                    ],
                    routine: 'both'
                }
            ];
            this.checklist = this.generateChecklist();
            this.updateRoutines();
        }
    }

    generateChecklist() {
        const today = this.currentDate.toDateString();
        const savedChecklist = localStorage.getItem(`checklist_${today}`);
        
        if (savedChecklist) {
            return JSON.parse(savedChecklist);
        }

        // Generate from habits
        return this.habits.map(habit => ({
            id: habit.id,
            name: habit.name,
            completed: false,
            date: today
        }));
    }

    updateRoutines() {
        this.routines = { morning: [], evening: [] };
        this.habits.forEach(habit => {
            if (habit.routine === 'morning' || habit.routine === 'both') {
                this.routines.morning.push(habit);
            }
            if (habit.routine === 'evening' || habit.routine === 'both') {
                this.routines.evening.push(habit);
            }
        });
    }

    setupEventListeners() {
        // Add habit button
        document.getElementById('addHabitBtn').addEventListener('click', () => this.openModal());
        
        // Modal close buttons
        document.querySelector('.close').addEventListener('click', () => this.closeModal());
        document.getElementById('cancelModal').addEventListener('click', () => this.closeModal());
        
        // Add label button
        document.getElementById('addLabelBtn').addEventListener('click', () => this.addLabelInput());
        
        // Form submit
        document.getElementById('habitForm').addEventListener('submit', (e) => this.saveHabit(e));
        
        // Reset data
        document.getElementById('resetData').addEventListener('click', (e) => {
            e.preventDefault();
            if (confirm('Reset all data? This cannot be undone.')) {
                localStorage.clear();
                location.reload();
            }
        });
        
        // Export data
        document.getElementById('exportData').addEventListener('click', (e) => {
            e.preventDefault();
            this.exportData();
        });
        
        // Close modal on outside click
        window.addEventListener('click', (e) => {
            const modal = document.getElementById('habitModal');
            if (e.target === modal) {
                this.closeModal();
            }
        });
    }

    openModal(habitId = null) {
        const modal = document.getElementById('habitModal');
        const modalTitle = document.getElementById('modalTitle');
        const form = document.getElementById('habitForm');
        
        if (habitId) {
            const habit = this.habits.find(h => h.id === habitId);
            if (habit) {
                this.editingId = habitId;
                modalTitle.textContent = 'Edit Habit';
                document.getElementById('habitName').value = habit.name;
                document.getElementById('habitRoutine').value = habit.routine || '';
                
                // Clear and add labels
                const container = document.getElementById('labelsContainer');
                container.innerHTML = '';
                habit.labels.forEach(label => {
                    this.addLabelInput(label.type, label.value);
                });
            }
        } else {
            this.editingId = null;
            modalTitle.textContent = 'Add New Habit';
            form.reset();
            document.getElementById('labelsContainer').innerHTML = '';
            this.addLabelInput(); // Add one empty label
        }
        
        modal.style.display = 'block';
    }

    closeModal() {
        document.getElementById('habitModal').style.display = 'none';
    }

    addLabelInput(type = 'area', value = '') {
        const container = document.getElementById('labelsContainer');
        const div = document.createElement('div');
        div.className = 'label-input-group';
        div.innerHTML = `
            <select class="label-type">
                <option value="area" ${type === 'area' ? 'selected' : ''}>Area</option>
                <option value="time" ${type === 'time' ? 'selected' : ''}>Time</option>
                <option value="difficulty" ${type === 'difficulty' ? 'selected' : ''}>Difficulty</option>
                <option value="custom" ${type === 'custom' ? 'selected' : ''}>Custom</option>
            </select>
            <input type="text" class="label-value" placeholder="Value" value="${value}">
            <button type="button" class="remove-label">×</button>
        `;
        
        div.querySelector('.remove-label').addEventListener('click', () => {
            div.remove();
        });
        
        container.appendChild(div);
    }

    saveHabit(e) {
        e.preventDefault();
        
        const name = document.getElementById('habitName').value;
        const routine = document.getElementById('habitRoutine').value;
        
        // Get labels
        const labels = [];
        document.querySelectorAll('.label-input-group').forEach(group => {
            const type = group.querySelector('.label-type').value;
            const value = group.querySelector('.label-value').value.trim();
            if (value) {
                let labelClass = '';
                switch(type) {
                    case 'area':
                        labelClass = value.toLowerCase().includes('learn') ? 'tag-learning' : 
                                    value.toLowerCase().includes('fit') ? 'tag-fitness' : 'tag-custom';
                        break;
                    case 'time':
                        labelClass = 'tag-time';
                        break;
                    case 'difficulty':
                        labelClass = value.toLowerCase().includes('easy') ? 'tag-easy' :
                                    value.toLowerCase().includes('med') ? 'tag-medium' : 'tag-hard';
                        break;
                    default:
                        labelClass = value.toLowerCase().includes('health') ? 'tag-health' : 'tag-custom';
                }
                
                labels.push({ type, value, class: labelClass });
            }
        });
        
        const habitData = {
            id: this.editingId || Date.now().toString(),
            name,
            labels,
            routine
        };
        
        if (this.editingId) {
            // Update existing habit
            const index = this.habits.findIndex(h => h.id === this.editingId);
            if (index !== -1) {
                this.habits[index] = habitData;
            }
        } else {
            // Add new habit
            this.habits.push(habitData);
        }
        
        this.updateRoutines();
        this.regenerateChecklist();
        this.saveData();
        this.render();
        this.closeModal();
    }

    regenerateChecklist() {
        const today = this.currentDate.toDateString();
        this.checklist = this.habits.map(habit => ({
            id: habit.id,
            name: habit.name,
            completed: false,
            date: today
        }));
    }

    toggleChecklistItem(habitId) {
        const item = this.checklist.find(item => item.id === habitId);
        if (item) {
            item.completed = !item.completed;
            this.saveChecklist();
            this.render();
        }
    }

    deleteHabit(habitId) {
        if (confirm('Delete this habit?')) {
            this.habits = this.habits.filter(h => h.id !== habitId);
            this.checklist = this.checklist.filter(item => item.id !== habitId);
            this.updateRoutines();
            this.saveData();
            this.render();
        }
    }

    editLabel(habitId, labelIndex) {
        const habit = this.habits.find(h => h.id === habitId);
        if (habit) {
            const newValue = prompt('Edit label value:', habit.labels[labelIndex].value);
            if (newValue !== null) {
                habit.labels[labelIndex].value = newValue;
                this.saveData();
                this.render();
            }
        }
    }

    calculateProgress() {
        if (this.checklist.length === 0) return 0;
        const completed = this.checklist.filter(item => item.completed).length;
        return Math.round((completed / this.checklist.length) * 100);
    }

    updateDate() {
        const options = { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' };
        document.getElementById('currentDate').textContent = 
            this.currentDate.toLocaleDateString('en-US', options);
    }

    saveData() {
        const data = {
            habits: this.habits,
            routines: this.routines,
            checklist: this.checklist
        };
        localStorage.setItem('habitTracker', JSON.stringify(data));
        
        // Save checklist for today
        const today = this.currentDate.toDateString();
        localStorage.setItem(`checklist_${today}`, JSON.stringify(this.checklist));
    }

    saveChecklist() {
        const today = this.currentDate.toDateString();
        localStorage.setItem(`checklist_${today}`, JSON.stringify(this.checklist));
        
        // Update main data
        const data = {
            habits: this.habits,
            routines: this.routines,
            checklist: this.checklist
        };
        localStorage.setItem('habitTracker', JSON.stringify(data));
    }

    exportData() {
        const dataStr = JSON.stringify({
            habits: this.habits,
            routines: this.routines,
            exportDate: new Date().toISOString()
        }, null, 2);
        
        const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
        
        const exportFileDefaultName = `habit-tracker-export-${new Date().toISOString().split('T')[0]}.json`;
        
        const linkElement = document.createElement('a');
        linkElement.setAttribute('href', dataUri);
        linkElement.setAttribute('download', exportFileDefaultName);
        linkElement.click();
    }

    render() {
        this.renderHabits();
        this.renderChecklist();
        this.renderRoutines();
        this.renderProgress();
    }

    renderHabits() {
        const grid = document.getElementById('habitsGrid');
        grid.innerHTML = this.habits.map(habit => `
            <div class="habit-card" data-id="${habit.id}">
                <div class="habit-card-header">
                    <h3 class="habit-name">${habit.name}</h3>
                    <div class="habit-actions">
                        <button class="edit-btn" onclick="tracker.openModal('${habit.id}')">✎</button>
                        <button class="delete-btn" onclick="tracker.deleteHabit('${habit.id}')">×</button>
                    </div>
                </div>
                <div class="habit-tags">
                    ${habit.labels.map((label, index) => `
                        <span class="tag ${label.class}">
                            ${label.type}: ${label.value}
                            <button class="tag-edit" onclick="tracker.editLabel('${habit.id}', ${index})">✎</button>
                        </span>
                    `).join('')}
                </div>
            </div>
        `).join('');
    }

    renderChecklist() {
        const checklist = document.getElementById('checklist');
        checklist.innerHTML = this.checklist.map(item => `
            <label class="checklist-item ${item.completed ? 'completed' : ''}">
                <input type="checkbox" 
                       ${item.completed ? 'checked' : ''} 
                       onchange="tracker.toggleChecklistItem('${item.id}')">
                ${item.name}
            </label>
        `).join('');
    }

    renderRoutines() {
        const grid = document.getElementById('routineGrid');
        grid.innerHTML = `
            <div class="routine-card">
                <h3 class="routine-time">Morning</h3>
                <ul class="routine-list">
                    ${this.routines.morning.map(habit => `
                        <li>
                            <span class="routine-item-name">${habit.name}</span>
                            <span class="routine-item-time">
                                ${habit.labels.find(l => l.type === 'time')?.value || ''}
                            </span>
                        </li>
                    `).join('')}
                    ${this.routines.morning.length === 0 ? '<li>No morning habits</li>' : ''}
                </ul>
            </div>
            <div class="routine-card">
                <h3 class="routine-time">Evening</h3>
                <ul class="routine-list">
                    ${this.routines.evening.map(habit => `
                        <li>
                            <span class="routine-item-name">${habit.name}</span>
                            <span class="routine-item-time">
                                ${habit.labels.find(l => l.type === 'time')?.value || ''}
                            </span>
                        </li>
                    `).join('')}
                    ${this.routines.evening.length === 0 ? '<li>No evening habits</li>' : ''}
                </ul>
            </div>
        `;
    }

    renderProgress() {
        const progress = this.calculateProgress();
        document.getElementById('progressPercent').textContent = `${progress}%`;
        document.getElementById('progressBar').style.width = `${progress}%`;
    }
}

// Initialize the app
const tracker = new HabitTracker();