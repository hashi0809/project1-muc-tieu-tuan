const projects = [];

function createProjectTask(title, details, date, completed, goalClass = "no-goal") {
    const task = document.querySelector(".task-item").cloneNode(true);
    const button = task.querySelector(".task-toggle");
    const goal = document.querySelector(".task-goal." + goalClass);
    const time = task.querySelector("time");

    task.removeAttribute("id");
    task.querySelector(".task-title").textContent = title;
    task.querySelector(".task-goal").replaceWith(goal.cloneNode(true));
    task.querySelector(".task-meta span:last-child").textContent = details;
    time.dateTime = date;
    time.textContent = date.slice(3) + "/" + date.slice(0, 2);

    button.setAttribute("aria-label", "Hoàn thành: " + title);
    button.addEventListener("click", toggleTask);
    setTaskStatus(task, completed);
    return task;
}

function prepareProject(selector, name, tasks) {
    const group = document.querySelector(selector);
    const titlePrefix = group.querySelector("h2").firstChild;
    const description = group.querySelector(".group-header > span");
    const list = group.querySelector(".task-list");
    const addButton = document.createElement("button");

    addButton.type = "button";
    addButton.className = "project-add-task";
    addButton.textContent = "+ Thêm việc";
    addButton.disabled = true;
    group.append(addButton);

    projects.push({
        titlePrefix: titlePrefix,
        description: description,
        list: list,
        name: name,
        tasks: tasks,
        originalPrefix: titlePrefix.textContent,
        originalDescription: description.textContent,
        originalTasks: list.querySelectorAll(".task-item")
    });
}

prepareProject(".urgent", "Học tập — Project 1", [
    document.getElementById("probabilityExercise"),
    document.getElementById("chapterOutline"),
    document.getElementById("portfolioCV"),
    document.getElementById("portfolioSlides")
]);

prepareProject(".planned", "CLB", [
    document.getElementById("probabilityReading"),
    document.getElementById("ieltsListening"),
    document.getElementById("nextWeekPlan"),
    createProjectTask("Gửi nháp portfolio cho bạn góp ý", "Học tập · 30 phút", "12-03", true, "goal-two")
]);

prepareProject(".delegated", "Cá nhân", [
    createProjectTask("Dọn hộp thư", "Hành chính · 40 phút", "11-30", true),
    createProjectTask("Trả lời tin nhắn CLB gấp", "CLB · 55 phút", "12-01", true),
    document.getElementById("clubMeeting")
]);

prepareProject(".discarded", "Giải trí", [
    createProjectTask("Lướt mạng xã hội", "Giải trí · 50 phút", "11-30", false),
    createProjectTask("Sắp xếp lại mẫu nhãn trong Notion", "Hành chính · 42 phút", "12-01", true),
    createProjectTask("Tìm mẫu icon mới", "Giải trí · 21 phút", "12-02", true)
]);

function setProjectView(isProjectView) {
    if (document.body.classList.contains("project") === isProjectView) {
        return;
    }

    document.body.classList.toggle("project", isProjectView);

    for (const project of projects) {
        let tasks;

        if (isProjectView) {
            project.titlePrefix.textContent = project.name + " (";
            project.description.textContent = "Danh sách tự tạo";
            tasks = project.tasks;
        } else {
            project.titlePrefix.textContent = project.originalPrefix;
            project.description.textContent = project.originalDescription;
            tasks = project.originalTasks;
        }

        project.list.replaceChildren();
        for (const task of tasks) {
            project.list.append(task);
        }
        project.list.scrollTop = 0;
    }

    filterTasks();
}
