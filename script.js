const totalStat = document.getElementById("total-stat");
const completedStat = document.getElementById("completed-stat");
const pendingStat = document.getElementById("pending-stat");
const taskInput = document.getElementById("task-input");
const addTaskButton = document.getElementById("add-task-btn");
const taskList = document.getElementById("task-list");
const taskCount = document.getElementById("task-count");
const themeToggle = document.getElementById("theme-toggle");
const currentDate = document.getElementById("current-date");
const greeting = document.getElementById("greeting");

const progressPercent = document.getElementById("progress-percent");
const progressFill = document.getElementById("progress-fill");

const taskCategory = document.getElementById("task-category");
const taskPriority = document.getElementById("task-priority");
const categoryFilter = document.getElementById("category-filter");
const taskSearch = document.getElementById("task-search");
const taskSort = document.getElementById("task-sort");

const calendarMonth = document.getElementById("calendar-month");
const calendarDays = document.getElementById("calendar-days");
const prevMonth = document.getElementById("prev-month");
const nextMonth = document.getElementById("next-month");
const selectedDateLabel = document.getElementById("selected-date-label");
const weekDays = document.getElementById("week-days");
const weekRange = document.getElementById("week-range");
const taskRepeat = document.getElementById("task-repeat");
const notesList = document.getElementById("notes-list");
const noteTitle = document.getElementById("note-title");
const noteContent = document.getElementById("note-content");
const saveNoteButton = document.getElementById("save-note-btn");
const analyticsChart = document.getElementById("analytics-chart");
const weeklyCompleted = document.getElementById("weekly-completed");
const weeklyRate = document.getElementById("weekly-rate");
const exportDataButton = document.getElementById("export-data-btn");

// Date helpers
function getDateKey(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function formatDate(dateKey) {
    const [year, month, day] = dateKey.split("-").map(Number);

    return new Date(year, month - 1, day);
}

const today = new Date();
const todayKey = getDateKey(today);

let selectedDate = todayKey;

let monthCursor = new Date(
    today.getFullYear(),
    today.getMonth(),
    1
);

// Load saved tasks
let tasks = JSON.parse(localStorage.getItem("littleDayTasks") || "[]");
let notes = JSON.parse(localStorage.getItem("littleDayNotes") || "[]");
let editingNoteId = null;

// Give older tasks default categories and dates
tasks.forEach(task => {
    if (!task.category) {
        task.category = "Personal";
    }

    if (!task.dueDate) {
        task.dueDate = todayKey;
    }

    if (!task.priority) task.priority = "Medium";
    if (!task.repeat) task.repeat = "none";
});

function saveTasks() {
    localStorage.setItem(
        "littleDayTasks",
        JSON.stringify(tasks)
    );
}

// Greeting
function updateGreeting() {
    const now = new Date();
    const hour = now.getHours();

    let message;

    if (hour < 12) {
        message = "Good morning.";
    } else if (hour < 17) {
        message = "Good afternoon.";
    } else {
        message = "Good evening.";
    }

    greeting.textContent = message;

    currentDate.textContent = now.toLocaleDateString("en-IN", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
    }).toUpperCase();
}

// Render calendar
function renderCalendar() {
    calendarDays.innerHTML = "";

    calendarMonth.textContent = monthCursor.toLocaleDateString(
        "en-IN",
        {
            month: "long",
            year: "numeric"
        }
    );

    const year = monthCursor.getFullYear();
    const month = monthCursor.getMonth();

    const firstDay = new Date(year, month, 1);
    const startingDay = firstDay.getDay();

    for (let i = 0; i < 42; i++) {
        const date = new Date(year, month, 1 - startingDay + i);
        const dateKey = getDateKey(date);

        const dayButton = document.createElement("button");
        dayButton.textContent = date.getDate();

        if (dateKey === todayKey) {
            dayButton.classList.add("today");
        }

        if (dateKey === selectedDate) {
            dayButton.classList.add("selected");
        }

        if (date.getMonth() !== month) {
            dayButton.classList.add("other-month");
        }

        const hasTasks = tasks.some(
            task => task.dueDate === dateKey
        );

        if (hasTasks) {
            dayButton.classList.add("has-tasks");
        }

        dayButton.addEventListener("click", function() {
            selectedDate = dateKey;

            renderCalendar();
            renderTasks();
        });

        calendarDays.appendChild(dayButton);
    }
}

// Show the seven days around the selected date
function renderWeek() {
    weekDays.innerHTML = "";
    const chosenDate = formatDate(selectedDate);
    const startOfWeek = new Date(chosenDate);
    startOfWeek.setDate(chosenDate.getDate() - chosenDate.getDay());
    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + 6);
    const opts = { day: "numeric", month: "short" };
    weekRange.textContent = `${startOfWeek.toLocaleDateString("en-IN", opts)} – ${endOfWeek.toLocaleDateString("en-IN", opts)}`;
    for (let i = 0; i < 7; i++) {
        const date = new Date(startOfWeek);
        date.setDate(startOfWeek.getDate() + i);
        const dateKey = getDateKey(date);
        const dayTasks = tasks.filter(task => task.dueDate === dateKey);
        const button = document.createElement("button");
        button.type = "button";
        button.className = "week-day";
        if (dateKey === todayKey) button.classList.add("today");
        if (dateKey === selectedDate) button.classList.add("selected");
        const name = document.createElement("span");
        name.className = "week-day-name";
        name.textContent = date.toLocaleDateString("en-IN", { weekday: "short" });
        const number = document.createElement("strong");
        number.className = "week-day-number";
        number.textContent = date.getDate();
        const count = document.createElement("small");
        count.textContent = dayTasks.length ? `${dayTasks.length} ${dayTasks.length === 1 ? "task" : "tasks"}` : "—";
        button.append(name, number, count);
        button.addEventListener("click", () => {
            selectedDate = dateKey;
            renderCalendar();
            renderTasks();
        });
        weekDays.appendChild(button);
    }
}

// Update progress for selected date
function updateTaskCount() {
    const dailyTasks = tasks.filter(
        task => task.dueDate === selectedDate
    );

    const completedTasks = dailyTasks.filter(
        task => task.completed
    ).length;

    const remainingTasks = dailyTasks.length - completedTasks;

    const percentage = dailyTasks.length === 0
        ? 0
        : Math.round(
            (completedTasks / dailyTasks.length) * 100
        );

    taskCount.textContent = `${remainingTasks} tasks left ♡`;
    progressPercent.textContent = `${percentage}%`;
    progressFill.style.width = `${percentage}%`;
}
function updateStatistics() {
    const total = tasks.length;

    const completed = tasks.filter(
        task => task.completed
    ).length;

    const pending = total - completed;

    totalStat.textContent = total;
    completedStat.textContent = completed;
    pendingStat.textContent = pending;
}
// Display tasks
function renderTasks() {
    taskList.innerHTML = "";
    renderWeek();

    const dailyTasks = tasks.filter(
        task => task.dueDate === selectedDate
    );

    const selectedCategory = categoryFilter.value;
    const searchText = taskSearch.value.trim().toLowerCase();
    const sortType = taskSort.value;

    let visibleTasks = dailyTasks.filter(task => {
        const matchesCategory =
            selectedCategory === "All" ||
            task.category === selectedCategory;

        const matchesSearch =
            task.text.toLowerCase().includes(searchText);

        return matchesCategory && matchesSearch;
    });

    const priorityOrder = {
        High: 1,
        Medium: 2,
        Low: 3
    };

    if (sortType === "high") {
        visibleTasks.sort((a, b) =>
            priorityOrder[a.priority] - priorityOrder[b.priority]
        );
    } else if (sortType === "low") {
        visibleTasks.sort((a, b) =>
            priorityOrder[b.priority] - priorityOrder[a.priority]
        );
    }

    selectedDateLabel.textContent =
        formatDate(selectedDate).toLocaleDateString("en-IN", {
            weekday: "long",
            day: "numeric",
            month: "long"
        });

    if (visibleTasks.length === 0) {
        taskList.innerHTML = `
            <div class="empty-state">
                <span>✿</span>
                <p>Nothing here for now.</p>
                <small>A little space for new beginnings.</small>
            </div>
        `;
    }

    visibleTasks.forEach(function(task) {
        const newTask = document.createElement("div");
        newTask.classList.add("task-card");

        const taskContent = document.createElement("div");
        taskContent.classList.add("task-content");

        const taskText = document.createElement("span");
        taskText.classList.add("task-text");
        taskText.textContent = task.text;

        const categoryLabel = document.createElement("span");
        categoryLabel.classList.add("task-category-label");
        categoryLabel.textContent = task.category;
        categoryLabel.classList.add(task.category.toLowerCase());

        const priorityLabel = document.createElement("span");
        priorityLabel.classList.add("priority-label");
        priorityLabel.classList.add(task.priority.toLowerCase());
        priorityLabel.textContent = `${task.priority} priority`;

        const taskActions = document.createElement("div");
        taskActions.classList.add("task-actions");

        const editButton = document.createElement("button");
        editButton.type = "button";
        editButton.textContent = "✎";
        editButton.setAttribute("aria-label", `Edit ${task.text}`);

        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.textContent = "×";
        deleteButton.setAttribute("aria-label", `Delete ${task.text}`);

        if (task.completed) {
            newTask.classList.add("completed");
        }

        newTask.addEventListener("click", function() {
            task.completed = !task.completed;

            // Completing a repeating task schedules its next occurrence.
            if (task.completed && task.repeat && task.repeat !== "none") {
                const nextDate = formatDate(task.dueDate);
                nextDate.setDate(nextDate.getDate() + (task.repeat === "daily" ? 1 : 7));
                const nextKey = getDateKey(nextDate);
                const alreadyScheduled = tasks.some(item =>
                    item.id !== task.id && item.text === task.text &&
                    item.dueDate === nextKey && item.repeat === task.repeat
                );
                if (!alreadyScheduled) {
                    tasks.push({ ...task, id: Date.now() + Math.floor(Math.random() * 1000), completed: false, dueDate: nextKey });
                }
            }

            saveTasks();
            renderTasks();
        });

        editButton.addEventListener("click", function(event) {
            event.stopPropagation();

            const updatedText = prompt(
                "Edit your task:",
                task.text
            );

            if (updatedText === null || updatedText.trim() === "") {
                return;
            }

            task.text = updatedText.trim();

            saveTasks();
            renderTasks();
        });

        deleteButton.addEventListener("click", function(event) {
            event.stopPropagation();

            tasks = tasks.filter(
                item => item.id !== task.id
            );

            saveTasks();
            renderCalendar();
            renderTasks();
        });

        taskContent.appendChild(taskText);
        taskContent.appendChild(categoryLabel);
        taskContent.appendChild(priorityLabel);

        taskActions.appendChild(editButton);
        taskActions.appendChild(deleteButton);

        newTask.appendChild(taskContent);
        newTask.appendChild(taskActions);

        taskList.appendChild(newTask);
    });

    updateTaskCount();
    updateStatistics();
    renderAnalytics();
}

// Add task to selected date
function addTask() {
    const text = taskInput.value.trim();

    if (text === "") {
        return;
    }

    const newTask = {
        id: Date.now(),
        text: text,
        category: taskCategory.value,
        priority: taskPriority.value,
        completed: false,
        dueDate: selectedDate,
        repeat: taskRepeat.value
    };

    tasks.push(newTask);

    saveTasks();
    renderCalendar();
    renderTasks();

    taskInput.value = "";
    taskRepeat.value = "none";
}

// Notes: saved separately from tasks in this browser.
function saveNotes() {
    localStorage.setItem("littleDayNotes", JSON.stringify(notes));
}

function renderNotes() {
    notesList.innerHTML = "";
    if (notes.length === 0) {
        notesList.innerHTML = '<div class="notes-empty">✧ Your notes will live here.</div>';
        return;
    }

    notes.forEach(note => {
        const card = document.createElement("article");
        card.className = "note-card";
        const title = document.createElement("h3");
        title.textContent = note.title || "Untitled note";
        const body = document.createElement("p");
        body.textContent = note.content;
        const actions = document.createElement("div");
        actions.className = "note-actions";
        const edit = document.createElement("button");
        edit.type = "button";
        edit.textContent = "Edit";
        edit.addEventListener("click", () => {
            noteTitle.value = note.title;
            noteContent.value = note.content;
            editingNoteId = note.id;
            saveNoteButton.textContent = "Update note";
            noteTitle.focus();
        });
        const remove = document.createElement("button");
        remove.type = "button";
        remove.textContent = "Delete";
        remove.addEventListener("click", () => {
            notes = notes.filter(item => item.id !== note.id);
            saveNotes();
            renderNotes();
        });
        actions.append(edit, remove);
        card.append(title, body, actions);
        notesList.appendChild(card);
    });
}

function addNote() {
    const title = noteTitle.value.trim();
    const content = noteContent.value.trim();
    if (!title && !content) return;
    if (editingNoteId !== null) {
        const existingNote = notes.find(note => note.id === editingNoteId);
        if (existingNote) {
            existingNote.title = title;
            existingNote.content = content;
        }
        editingNoteId = null;
        saveNoteButton.textContent = "+ Save note";
    } else {
        notes.unshift({ id: Date.now(), title, content, createdAt: new Date().toISOString() });
    }
    saveNotes();
    renderNotes();
    noteTitle.value = "";
    noteContent.value = "";
}

// A simple seven-day summary based on tasks currently stored in the app.
function renderAnalytics() {
    analyticsChart.innerHTML = "";
    const days = [];
    for (let offset = 6; offset >= 0; offset--) {
        const date = new Date();
        date.setDate(date.getDate() - offset);
        const key = getDateKey(date);
        const dayTasks = tasks.filter(task => task.dueDate === key);
        const done = dayTasks.filter(task => task.completed).length;
        days.push({ label: date.toLocaleDateString("en-IN", { weekday: "short" }), done, total: dayTasks.length });
    }
    const maxValue = Math.max(1, ...days.map(day => day.total));
    days.forEach(day => {
        const item = document.createElement("div");
        item.className = "chart-day";
        const count = document.createElement("span");
        count.textContent = String(day.done);
        const track = document.createElement("div");
        track.className = "chart-track";
        const bar = document.createElement("div");
        bar.className = "chart-bar";
        bar.style.height = `${day.total ? Math.max(5, (day.done / maxValue) * 100) : 3}%`;
        if (day.done === 0) bar.classList.add("zero");
        track.appendChild(bar);
        const label = document.createElement("small");
        label.textContent = day.label;
        item.append(count, track, label);
        analyticsChart.appendChild(item);
    });
    const completed = days.reduce((sum, day) => sum + day.done, 0);
    const total = days.reduce((sum, day) => sum + day.total, 0);
    weeklyCompleted.textContent = completed;
    weeklyRate.textContent = total ? `${Math.round((completed / total) * 100)}%` : "0%";
}

function exportData() {
    const backup = { tasks, notes, exportedAt: new Date().toISOString() };
    const file = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(file);
    const link = document.createElement("a");
    link.href = url;
    link.download = "little-day-backup.json";
    link.click();
    URL.revokeObjectURL(url);
}

// Event listeners
addTaskButton.addEventListener("click", addTask);

taskInput.addEventListener("keydown", function(event) {
    if (event.key === "Enter") {
        addTask();
    }
});

saveNoteButton.addEventListener("click", addNote);
noteContent.addEventListener("keydown", event => {
    if ((event.ctrlKey || event.metaKey) && event.key === "Enter") addNote();
});
exportDataButton.addEventListener("click", exportData);
categoryFilter.addEventListener("change", renderTasks);
taskSearch.addEventListener("input", renderTasks);
taskSort.addEventListener("change", renderTasks);

prevMonth.addEventListener("click", function() {
    monthCursor.setMonth(monthCursor.getMonth() - 1);
    renderCalendar();
    renderWeek();
});

nextMonth.addEventListener("click", function() {
    monthCursor.setMonth(monthCursor.getMonth() + 1);
    renderCalendar();
    renderWeek();
});
// Dark mode toggle

const savedTheme = localStorage.getItem("littleDayTheme");

if (savedTheme === "dark") {
    document.body.classList.add("dark-mode");
    themeToggle.textContent = "☀";
}

themeToggle.addEventListener("click", function() {
    document.body.classList.toggle("dark-mode");

    const isDark = document.body.classList.contains("dark-mode");

    themeToggle.textContent = isDark ? "☀" : "☾";

    localStorage.setItem(
        "littleDayTheme",
        isDark ? "dark" : "light"
    );
});
// Installable app support (PWA)
const installAppButton = document.getElementById("install-app-btn");
const settingsInstallButton = document.getElementById("settings-install-btn");
const installHelp = document.getElementById("install-help");
let installPromptEvent = null;

function showInstallHelp(message) {
    if (installHelp) installHelp.textContent = message;
}

window.addEventListener("beforeinstallprompt", event => {
    event.preventDefault();
    installPromptEvent = event;
    if (installAppButton) installAppButton.hidden = false;
    if (settingsInstallButton) settingsInstallButton.disabled = false;
    showInstallHelp("Your browser can install little.day. Use the install button whenever you're ready.");
});

async function installApp() {
    if (!installPromptEvent) {
        showInstallHelp("If no install prompt appears, use your browser menu and choose 'Install app' or 'Add to Home Screen'.");
        return;
    }
    installPromptEvent.prompt();
    await installPromptEvent.userChoice;
    installPromptEvent = null;
    if (installAppButton) installAppButton.hidden = true;
}

if (installAppButton) installAppButton.addEventListener("click", installApp);
if (settingsInstallButton) settingsInstallButton.addEventListener("click", installApp);

window.addEventListener("appinstalled", () => {
    if (installAppButton) installAppButton.hidden = true;
    showInstallHelp("little.day is installed. You can open it from your apps list or home screen.");
});

// Service workers need localhost or HTTPS. They do not run from a file:// URL.
if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost" || location.hostname === "127.0.0.1")) {
    window.addEventListener("load", () => {
        navigator.serviceWorker.register("./sw.js").catch(error => {
            console.warn("little.day offline setup could not start:", error);
            showInstallHelp("Offline support could not start in this browser session. You can still use the app online.");
        });
    });
}

// Start app
saveTasks();
updateGreeting();
renderCalendar();
renderTasks();
renderNotes();
renderAnalytics();


// Multi-page navigation: show one screen at a time.
(function setupPageNavigation() {
 const links=[...document.querySelectorAll('.main-nav a')];
 const pages=[...document.querySelectorAll('.app-page[data-page]')];
 const targets={overview:'#overview',calendar:'#calendar-panel',tasks:'#tasks-panel',notes:'#notes-panel',insights:'#analytics-panel',settings:'#settings-panel'};
 const hashToPage={'#overview':'overview','#calendar-panel':'calendar','#tasks-panel':'tasks','#notes-panel':'notes','#analytics-panel':'insights','#settings-panel':'settings','#calendar':'calendar','#tasks':'tasks','#notes':'notes','#insights':'insights','#settings':'settings'};
 function showPage(name,update=true){
  const page=targets[name]?name:'overview';
  pages.forEach(section=>{
   const active=section.dataset.page===page;
   section.classList.toggle('page-hidden',!active);
   section.setAttribute('aria-hidden',String(!active));
   if(active){
    section.classList.remove('page-enter');
    void section.offsetWidth;
    section.classList.add('page-enter');
    section.addEventListener('animationend',()=>section.classList.remove('page-enter'),{once:true});
   } else section.classList.remove('page-enter');
  });
  links.forEach(link=>{if(link.hash===targets[page])link.setAttribute('aria-current','page');else link.removeAttribute('aria-current');});
  if(update)history.replaceState(null,'','#'+page);
  window.scrollTo({top:0,behavior:'smooth'});
 }
 links.forEach(link=>link.addEventListener('click',event=>{event.preventDefault();showPage(hashToPage[link.hash]||'overview');}));
 showPage(hashToPage[location.hash]||'overview',false);
})();
