const projects = [];

function prepareProject(selector, name, tasks) {
    const group = document.querySelector(selector);
    const titlePrefix = group.querySelector("h2").firstChild;
    const description = group.querySelector(".group-header > span");
    const list = group.querySelector(".task-list");
    const addButton = document.createElement("button");

    addButton.type = "button";
    addButton.className = "project-add-task";
    addButton.textContent = "+ Thêm việc";
    addButton.setAttribute("aria-label", "Thêm việc vào " + name);
    addButton.addEventListener("click", function () {
        openTaskForm(name);
    });
    group.append(addButton);
    taskProject.add(new Option(name, name));

    projects.push({
        titlePrefix: titlePrefix,
        description: description,
        list: list,
        name: name,
        tasks: tasks,
        originalPrefix: titlePrefix.textContent,
        originalDescription: description.textContent,
        originalTasks: matrixTasks[group.dataset.quadrant]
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
    createTask("Gửi nháp portfolio cho bạn góp ý", "Học tập · 30 phút", "12-03", "len-lich", "MT2", true)
]);

prepareProject(".delegated", "Cá nhân", [
    createTask("Dọn hộp thư", "Hành chính · 40 phút", "11-30", "nho-nguoi-khac", "none", true),
    createTask("Trả lời tin nhắn CLB gấp", "CLB · 55 phút", "12-01", "nho-nguoi-khac", "none", true),
    document.getElementById("clubMeeting")
]);

prepareProject(".discarded", "Giải trí", [
    createTask("Lướt mạng xã hội", "Giải trí · 50 phút", "11-30", "loai-bo", "none", false),
    createTask("Sắp xếp lại mẫu nhãn trong Notion", "Hành chính · 42 phút", "12-01", "loai-bo", "none", true),
    createTask("Tìm mẫu icon mới", "Giải trí · 21 phút", "12-02", "loai-bo", "none", true)
]);

function setProjectView(isProjectView) {
    if (document.body.classList.contains("project") === isProjectView) {
        return;
    }

    document.body.classList.toggle("project", isProjectView);

    renderTaskGroups();
}

function renderTaskGroups() {
    const isProjectView = document.body.classList.contains("project");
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
