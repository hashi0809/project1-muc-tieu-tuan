const listButton = document.querySelector("#list");
const gridButton = document.querySelector("#grid");
const projectButton = document.querySelector("#newGroup");

function showList() {
    setProjectView(false);
    document.body.classList.remove("grid");
    listButton.setAttribute("aria-pressed", "true");
    gridButton.setAttribute("aria-pressed", "false");
}

function showGrid() {
    setProjectView(false);
    useGridLayout();
}

function showProjects() {
    setProjectView(true);
    useGridLayout();
}

function useGridLayout() {
    document.body.classList.add("grid");
    listButton.setAttribute("aria-pressed", "false");
    gridButton.setAttribute("aria-pressed", "true");
}

listButton.addEventListener("click", showList);
gridButton.addEventListener("click", showGrid);
projectButton.addEventListener("click", showProjects);
