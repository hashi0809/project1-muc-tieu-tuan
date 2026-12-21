const listButton = document.querySelector("#list");
const gridButton = document.querySelector("#grid");

function showList() {
    document.body.classList.remove("grid");
    listButton.setAttribute("aria-pressed", "true");
    gridButton.setAttribute("aria-pressed", "false");
}

function showGrid() {
    document.body.classList.add("grid");
    listButton.setAttribute("aria-pressed", "false");
    gridButton.setAttribute("aria-pressed", "true");
}

listButton.addEventListener("click", showList);
gridButton.addEventListener("click", showGrid);
