const searchInput = document.querySelector("#search");
const quadrantFilter = document.querySelector("#quadrantFilter");
const statusFilter = document.querySelector("#statusFilter");
const goalFilter = document.querySelector("#goalFilter");
const taskGroups = document.querySelectorAll(".task-group");
const noResults = document.querySelector("#noResults");
const taskDialog = document.querySelector("#taskDialog");
const taskForm = document.querySelector("#taskForm");
const taskName = document.querySelector("#taskName");
const taskQuadrant = document.querySelector("#taskQuadrant");
const taskProject = document.querySelector("#taskProject");
const taskGoal = document.querySelector("#taskGoal");
const taskNotice = document.querySelector("#taskNotice");
const taskTemplate = document.querySelector(".task-item").cloneNode(true);
const matrixTasks = {};
const goalNames = {};
let lastAddedTask = null;

function filterTasks() {
    const keyword = searchInput.value.trim().toLowerCase();
    taskNotice.hidden = true;
    let totalVisible = 0;

    for (const group of taskGroups) {
        let visibleCount = 0;

        for (const task of group.querySelectorAll(".task-item")) {
            const title = task.querySelector(".task-title").textContent;
            const goal = task.querySelector(".task-goal").dataset.goal;
            let status = "pending";
            if (task.classList.contains("completed")) {
                status = "done";
            }

            const matchesName = title.toLowerCase().includes(keyword);
            const matchesStatus = statusFilter.value === "" || statusFilter.value === status;
            const matchesQuadrant = quadrantFilter.value === "" || quadrantFilter.value === task.dataset.quadrant;
            const matchesGoal = goalFilter.value === "" || goalFilter.value === goal;

            task.hidden = !matchesName || !matchesStatus || !matchesQuadrant || !matchesGoal;

            if (!task.hidden) {
                visibleCount++;
            }
        }

        group.querySelector(".task-count").textContent = visibleCount;
        group.hidden = visibleCount === 0;
        totalVisible += visibleCount;
    }

    noResults.hidden = totalVisible > 0;
}

function setTaskStatus(task, completed) {
    const button = task.querySelector(".task-toggle");
    const icon = button.querySelector(".task-icon");
    const statusText = task.querySelector(".task-status strong");

    task.classList.toggle("completed", completed);
    button.setAttribute("aria-pressed", completed);

    if (completed) {
        icon.src = "../../assets/icons/task-completed.svg";
        statusText.textContent = "Đã xong";
    } else {
        icon.src = "../../assets/icons/task-pending.svg";
        statusText.textContent = "Chưa xong";
    }
}

function toggleTask(event) {
    const task = event.currentTarget.closest(".task-item");
    setTaskStatus(task, !task.classList.contains("completed"));
    if (typeof window.rvTodoSyncToggle === "function") {
        window.rvTodoSyncToggle(task);
    }
    filterTasks();
}

function createTask(title, details, date, quadrant, goal, completed) {
    const task = taskTemplate.cloneNode(true);
    const button = task.querySelector(".task-toggle");
    const label = task.querySelector(".task-goal");
    const time = task.querySelector("time");

    task.removeAttribute("id");
    task.dataset.quadrant = quadrant;
    task.querySelector(".task-title").textContent = title;
    label.dataset.goal = goal;
    label.textContent = goalNames[goal];
    task.querySelector(".task-meta span:last-child").textContent = details;
    time.dateTime = date;
    time.textContent = date.slice(3) + "/" + date.slice(0, 2);

    button.setAttribute("aria-label", "Hoàn thành: " + title);
    button.addEventListener("click", toggleTask);
    setTaskStatus(task, completed);
    return task;
}

function openTaskForm(projectName) {
    taskForm.reset();
    taskName.setCustomValidity("");
    taskQuadrant.value = quadrantFilter.value || "lam-ngay";
    taskGoal.value = goalFilter.value || "none";
    const inProject = document.body.classList.contains("project");
    taskProject.options[0].disabled = inProject;
    if (inProject) {
        taskProject.value = projectName || projects[0].name;
    } else {
        taskProject.value = "";
    }
    taskDialog.showModal();
}

function addTask(event) {
    event.preventDefault();
    taskName.value = taskName.value.replaceAll("\u200B", "").trim();
    if (!taskName.reportValidity()) {
        return;
    }

    const category = document.querySelector("#taskCategory").value.trim() || "Chung";
    const minutes = document.querySelector("#taskMinutes").valueAsNumber;
    const date = document.querySelector("#taskDate").value;
    const details = category + " · " + minutes + " phút";
    const quadrant = taskQuadrant.value;
    const task = createTask(taskName.value, details, date, quadrant, taskGoal.value, false);

    matrixTasks[quadrant].unshift(task);
    for (const project of projects) {
        if (project.name === taskProject.value) {
            project.tasks.unshift(task);
        }
    }

    if (typeof window.rvTodoSyncAdd === "function") {
        window.rvTodoSyncAdd(task, {
            name: taskName.value,
            group: category,
            minutes: minutes,
            date: date,
            quadrant: quadrant,
            goalCode: taskGoal.value,
            projectName: taskProject.value
        });
    }

    taskDialog.close();
    renderTaskGroups();
    if (task.hidden) {
        lastAddedTask = task;
        taskNotice.hidden = false;
        taskNotice.scrollIntoView({ block: "nearest" });
    } else {
        task.scrollIntoView({ block: "center" });
    }
}

function showAddedTask() {
    searchInput.value = "";
    statusFilter.value = "";
    quadrantFilter.value = "";
    goalFilter.value = "";
    filterTasks();
    lastAddedTask.scrollIntoView({ block: "center" });
}

for (const option of quadrantFilter.options) {
    if (option.value) {
        taskQuadrant.add(option.cloneNode(true));
    }
}

for (const option of goalFilter.options) {
    if (option.value) {
        taskGoal.add(option.cloneNode(true));
        goalNames[option.value] = option.textContent;
    }
}

for (const group of taskGroups) {
    const quadrant = group.dataset.quadrant;
    matrixTasks[quadrant] = [];
    for (const task of group.querySelectorAll(".task-item")) {
        task.dataset.quadrant = quadrant;
        matrixTasks[quadrant].push(task);
        const label = task.querySelector(".task-goal");
        label.textContent = goalNames[label.dataset.goal];
        task.querySelector(".task-toggle").addEventListener("click", toggleTask);
    }
}

document.querySelector(".add-task").addEventListener("click", function () {
    openTaskForm("");
});

document.querySelector("#cancelTask").addEventListener("click", function () {
    taskDialog.close();
});

taskName.addEventListener("input", function () {
    taskName.setCustomValidity("");
});

taskName.addEventListener("invalid", function () {
    taskName.setCustomValidity("Vui lòng nhập tên công việc.");
});

taskForm.addEventListener("submit", addTask);
document.querySelector("#showAddedTask").addEventListener("click", showAddedTask);
searchInput.addEventListener("input", filterTasks);
quadrantFilter.addEventListener("change", filterTasks);
statusFilter.addEventListener("change", filterTasks);
goalFilter.addEventListener("change", filterTasks);
filterTasks();
