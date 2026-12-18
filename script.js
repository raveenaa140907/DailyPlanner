
const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const taskTime = document.getElementById("taskTime");
const priority = document.getElementById("priority");
const taskList = document.getElementById("taskList");
const selectedDate = document.getElementById("selectedDate");
const notes = document.getElementById("notes");
const scheduleList = document.getElementById("scheduleList");

let tasks = JSON.parse(localStorage.getItem("tasks")) || [];

function getToday() {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

selectedDate.value = getToday();

function saveTasks() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
}

function saveNotes() {
    localStorage.setItem(
        "notes_" + selectedDate.value,
        notes.value
    );
}

function loadNotes() {
    notes.value =
        localStorage.getItem("notes_" + selectedDate.value) || "";
}

function displayTasks() {
    taskList.innerHTML = "";

    const todayTasks = tasks.filter(
        task => task.date === selectedDate.value
    );

    if (todayTasks.length === 0) {
        taskList.innerHTML =
            '<p class="empty">No tasks yet. Add your first task! 🌷</p>';
    }

    todayTasks.forEach(task => {
        const div = document.createElement("div");
        div.className = task.done ? "task done" : "task";

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = task.done;

        checkbox.addEventListener("change", () => {
            task.done = checkbox.checked;
            saveTasks();
            displayTasks();
        });

        const info = document.createElement("div");
        info.className = "task-info";

        const title = document.createElement("p");
        title.textContent = task.title;

        const details = document.createElement("small");
        details.textContent = task.time
            ? "⏰ " + task.time
            : "No time set";

        info.append(title, details);

        const badge = document.createElement("span");
        badge.className = "priority " + task.priority;
        badge.textContent = task.priority;

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete";
        deleteButton.textContent = "🗑️";
        deleteButton.setAttribute("aria-label", "Delete task");

        deleteButton.addEventListener("click", () => {
            tasks = tasks.filter(item => item.id !== task.id);
            saveTasks();
            displayTasks();
        });

        div.append(checkbox, info, badge, deleteButton);
        taskList.appendChild(div);
    });

    updateProgress(todayTasks);
    displaySchedule(todayTasks);
}

function updateProgress(todayTasks) {
    const total = todayTasks.length;

    const completed = todayTasks.filter(
        task => task.done
    ).length;

    document.getElementById("totalTasks").textContent = total;
    document.getElementById("completedTasks").textContent = completed;

    const percentage = total === 0
        ? 0
        : Math.round((completed / total) * 100);

    document.getElementById("progress").textContent =
        percentage + "%";

    document.getElementById("progressText").textContent =
        percentage + "% completed";

    document.getElementById("progressBar").style.width =
        percentage + "%";
}

function displaySchedule(todayTasks) {
    scheduleList.innerHTML = "";

    const scheduledTasks = todayTasks
        .filter(task => task.time)
        .sort((a, b) => a.time.localeCompare(b.time));

    if (scheduledTasks.length === 0) {
        scheduleList.innerHTML =
            '<p class="empty">No scheduled activities yet. Add a time to your tasks! ⏰</p>';
        return;
    }

    scheduledTasks.forEach(task => {
        const item = document.createElement("div");

        item.className = task.done
            ? "schedule-item completed"
            : "schedule-item";

        const time = document.createElement("span");
        time.className = "schedule-time";
        time.textContent = task.time;

        const name = document.createElement("span");
        name.className = "schedule-name";
        name.textContent = task.title;

        item.append(time, name);
        scheduleList.appendChild(item);
    });
}

taskForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const title = taskInput.value.trim();

    if (!title) return;

    const task = {
        id: Date.now(),
        title: title,
        time: taskTime.value,
        priority: priority.value,
        date: selectedDate.value,
        done: false
    };

    tasks.push(task);

    saveTasks();

    taskForm.reset();
    priority.value = "Medium";

    displayTasks();
});

selectedDate.addEventListener("change", () => {
    loadNotes();
    displayTasks();
});

notes.addEventListener("input", saveNotes);

loadNotes();
displayTasks();
