const searchInput = document.querySelector("#search");
const statusFilter = document.querySelector("#statusFilter");
const taskGroups = document.querySelectorAll(".task-group");
const noResults = document.querySelector("#noResults");

function filterTasks() {
    const keyword = searchInput.value.trim().toLowerCase();
    const selectedStatus = statusFilter.value;
    let totalVisible = 0;

    for (const group of taskGroups) {
        let visibleCount = 0;

        for (const task of group.querySelectorAll(".task-item")) {
            const title = task.querySelector(".task-title").textContent;
            const status = task.classList.contains("completed") ? "done" : "pending";
            const matchesName = title.toLowerCase().includes(keyword);
            const matchesStatus = selectedStatus === "" || selectedStatus === status;

            task.hidden = !matchesName || !matchesStatus;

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

function toggleTask(event) {
    const button = event.currentTarget;
    const task = button.closest(".task-item");
    const icon = button.querySelector(".task-icon");
    const statusText = task.querySelector(".task-status strong");
    const completed = task.classList.toggle("completed");

    button.setAttribute("aria-pressed", completed);

    if (completed) {
        icon.src = "assets/icons/task-completed.svg";
        statusText.textContent = "Đã xong";
    } else {
        icon.src = "assets/icons/task-pending.svg";
        statusText.textContent = "Chưa xong";
    }

    filterTasks();
}

for (const button of document.querySelectorAll(".task-toggle")) {
    button.addEventListener("click", toggleTask);
}

searchInput.addEventListener("input", filterTasks);
statusFilter.addEventListener("change", filterTasks);
filterTasks();
