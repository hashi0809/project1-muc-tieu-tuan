const projects = [];

function prepareProject(selector, name, tasks) {
    const group = document.querySelector(selector);
    if (!group) return;
    const groupName = group.querySelector(".group-name");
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
        groupName: groupName,
        description: description,
        list: list,
        name: name,
        tasks: tasks,
        originalName: groupName.textContent,
        originalDescription: description.textContent,
        originalTasks: matrixTasks[group.dataset.quadrant]
    });
}

// Projects will be created dynamically from localStorage or user input
// For now, we keep the structure ready but empty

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
            project.groupName.textContent = project.name;
            project.description.textContent = "Danh sách tự tạo";
            tasks = project.tasks;
        } else {
            project.groupName.textContent = project.originalName;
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
