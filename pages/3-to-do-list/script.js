let todoView = "list";
let lastGoalOptionsKey = null;

function todoEscapeHtml(text) {
  let result = "";
  if (text !== null && text !== undefined) {
    result = String(text);
  }
  result = result.split("&").join("&amp;");
  result = result.split("<").join("&lt;");
  result = result.split(">").join("&gt;");
  result = result.split('"').join("&quot;");
  result = result.split("'").join("&#39;");
  return result;
}

function todoEnsureState(rawState) {
  let state = rawState;
  if (!state || typeof state !== "object") {
    state = {};
  }
  if (!Array.isArray(state.goals)) {
    state.goals = [];
  }
  if (!Array.isArray(state.tasks)) {
    state.tasks = [];
  }
  if (!Array.isArray(state.groups)) {
    state.groups = ["Học tập", "Công việc", "Cá nhân"];
  }
  if (!Array.isArray(state.lists)) {
    state.lists = [];
  }
  if (!Array.isArray(state.focusSessions)) {
    state.focusSessions = [];
  }
  return state;
}

function todoLoadState() {
  return todoEnsureState(window.RVState.load());
}

function todoGetGoalText(state, goalId) {
  const goal = window.RVState.getGoalById(state, goalId);
  if (!goal) {
    return "Việc lẻ";
  }
  const goalName = String(goal.name || "");
  if (goal.code) {
    if (goalName) {
      return goal.code + " — " + goalName;
    }
    return String(goal.code);
  }
  return goalName || "Mục tiêu";
}

function todoGetGoalChipClass(state, goalId) {
  const colorKey = window.RVState.getGoalColorKey(state, goalId);
  if (colorKey === "le") {
    return "none";
  }
  return colorKey;
}

function todoFormatDate(dateValue) {
  if (!dateValue) {
    return "Chưa chọn ngày";
  }
  return window.RVState.formatDDMMYYYY(dateValue);
}

function todoFormatMinutes(minutesValue) {
  const minutes = Number(minutesValue);
  if (!minutes || minutes < 0) {
    return "0 phút";
  }
  return minutes + " phút";
}

function todoGetActiveGoals(state) {
  const activeGoals = [];
  for (let i = 0; i < state.goals.length; i++) {
    const goal = state.goals[i];
    if (goal && String(goal.name || "").trim() !== "") {
      activeGoals.push(goal);
    }
  }
  return activeGoals;
}

function todoFillGoalFilter(state) {
  const select = document.querySelector("#todo-filter-goal");
  const activeGoals = todoGetActiveGoals(state);
  let optionsKey = "";
  for (let i = 0; i < activeGoals.length; i++) {
    const goal = activeGoals[i];
    const goalCode = String(goal.code || "");
    optionsKey = optionsKey + String(goal.id || "") + "|" + goalCode + "|" + String(goal.name || "") + "\n";
  }
  if (optionsKey === lastGoalOptionsKey) {
    return;
  }
  lastGoalOptionsKey = optionsKey;
  const previousValue = select.value;
  let html = '<option value="all">Tất cả</option>';
  html = html + '<option value="">Việc lẻ</option>';
  let hasPrevious = false;
  if (previousValue === "all" || previousValue === "") {
    hasPrevious = true;
  }
  for (let j = 0; j < activeGoals.length; j++) {
    const goal = activeGoals[j];
    const goalId = String(goal.id || "");
    let goalLabel = String(goal.name || "");
    if (goal.code) {
      goalLabel = String(goal.code) + " — " + goalLabel;
    }
    html = html + '<option value="' + todoEscapeHtml(goalId) + '">' + todoEscapeHtml(goalLabel) + "</option>";
    if (goalId === previousValue) {
      hasPrevious = true;
    }
  }
  select.innerHTML = html;
  if (hasPrevious && previousValue !== undefined) {
    select.value = previousValue;
  } else {
    select.value = "all";
  }
}

function todoPass(task) {
  const searchInput = document.querySelector("#todo-search");
  const quadrantSelect = document.querySelector("#todo-filter-quadrant");
  const statusSelect = document.querySelector("#todo-filter-status");
  const goalSelect = document.querySelector("#todo-filter-goal");
  const search = searchInput.value.trim().toLowerCase();
  const quadrant = quadrantSelect.value;
  const status = statusSelect.value;
  const goal = goalSelect.value;
  const taskName = String(task.name || "").toLowerCase();
  if (search !== "" && taskName.indexOf(search) === -1) {
    return false;
  }
  if (quadrant !== "all" && window.RVState.getQuadrant(task) !== quadrant) {
    return false;
  }
  if (status === "open" && task.done) {
    return false;
  }
  if (status === "done" && !task.done) {
    return false;
  }
  if (goal !== "all") {
    let taskGoal = "";
    if (task.goalId) {
      taskGoal = String(task.goalId);
    }
    if (taskGoal !== goal) {
      return false;
    }
  }
  return true;
}

function todoShowListError(message) {
  const errorBox = document.querySelector("#todo-list-error");
  errorBox.textContent = message;
  errorBox.hidden = false;
}

function todoHideListError() {
  const errorBox = document.querySelector("#todo-list-error");
  errorBox.textContent = "";
  errorBox.hidden = true;
}

function todoRenderLists(state) {
  const box = document.querySelector("#todo-lists");
  let html = "";
  if (state.lists.length === 0) {
    html = '<p class="todo-empty">Chưa có danh sách tự tạo.</p>';
  }
  for (let i = 0; i < state.lists.length; i++) {
    const listItem = state.lists[i];
    if (!listItem || typeof listItem !== "object") {
      continue;
    }
    const listName = String(listItem.name || "");
    const listGroup = String(listItem.group || listName);
    const trimmedGroup = listGroup.trim();
    let count = 0;
    let doneCount = 0;
    for (let j = 0; j < state.tasks.length; j++) {
      const task = state.tasks[j];
      if (!task) {
        continue;
      }
      if (String(task.group || "").trim() === trimmedGroup) {
        count = count + 1;
        if (task.done) {
          doneCount = doneCount + 1;
        }
      }
    }
    html = html + '<article class="todo-list-card">';
    html = html + '<strong class="todo-list-name">' + todoEscapeHtml(listName) + "</strong>";
    html = html + '<p class="todo-list-meta">' + count + " việc · Đã xong " + doneCount + "/" + count + "</p>";
    html = html + '<button type="button" class="todo-list-add-btn" data-list-group="' + todoEscapeHtml(listGroup) + '">+ Thêm việc</button>';
    html = html + "</article>";
  }
  box.innerHTML = html;
  const buttons = box.querySelectorAll("[data-list-group]");
  for (let k = 0; k < buttons.length; k++) {
    buttons[k].addEventListener("click", function () {
      const targetGroup = this.getAttribute("data-list-group");
      window.RVModals.openTaskModal({ group: targetGroup });
    });
  }
}

function todoBuildTaskHtml(state, task) {
  const taskId = String(task.id || "");
  const taskName = String(task.name || "Không có tên");
  let taskGroup = String(task.group || "").trim();
  if (taskGroup === "") {
    taskGroup = "Chung";
  }
  const badgeText = window.RVState.getGoalBadgeText(state, task.goalId);
  const chipClass = todoGetGoalChipClass(state, task.goalId);
  const goalText = todoGetGoalText(state, task.goalId);
  const dateText = todoFormatDate(task.date);
  const minutesText = todoFormatMinutes(task.minutes);
  let checkedAttr = "";
  let nameClass = "todo-task-name";
  if (task.done) {
    checkedAttr = " checked";
    nameClass = nameClass + " is-done";
  }
  const metaText = dateText + " · " + minutesText + " · " + goalText + " · " + taskGroup;
  let html = '<div class="todo-task">';
  html = html + '<input class="todo-check" type="checkbox" data-check-id="' + todoEscapeHtml(taskId) + '" aria-label="Đánh dấu hoàn thành: ' + todoEscapeHtml(taskName) + '"' + checkedAttr + ">";
  html = html + '<button type="button" class="todo-task-main" data-task-id="' + todoEscapeHtml(taskId) + '">';
  html = html + '<span class="' + nameClass + '">' + todoEscapeHtml(taskName) + "</span>";
  html = html + '<span class="todo-task-meta">';
  html = html + '<span class="rv-goal-chip is-' + todoEscapeHtml(chipClass) + '">' + todoEscapeHtml(badgeText) + "</span>";
  html = html + '<span class="todo-meta-text">' + todoEscapeHtml(metaText) + "</span>";
  html = html + "</span>";
  html = html + "</button>";
  html = html + "</div>";
  return html;
}

function todoRenderBoard(state) {
  const quadrantFilter = document.querySelector("#todo-filter-quadrant").value;
  const groups = [
    { key: "lam-ngay", name: "Làm ngay" },
    { key: "len-lich", name: "Lên lịch" },
    { key: "nho-nguoi-khac", name: "Nhờ người khác" },
    { key: "loai-bo", name: "Loại bỏ" }
  ];
  let html = "";
  let visibleGroupCount = 0;
  for (let g = 0; g < groups.length; g++) {
    const groupInfo = groups[g];
    if (quadrantFilter !== "all" && groupInfo.key !== quadrantFilter) {
      continue;
    }
    visibleGroupCount = visibleGroupCount + 1;
    let itemsHtml = "";
    let count = 0;
    for (let i = 0; i < state.tasks.length; i++) {
      const task = state.tasks[i];
      if (!task) {
        continue;
      }
      if (window.RVState.getQuadrant(task) === groupInfo.key && todoPass(task)) {
        count = count + 1;
        itemsHtml = itemsHtml + todoBuildTaskHtml(state, task);
      }
    }
    if (count === 0) {
      itemsHtml = '<p class="todo-empty">Không có việc.</p>';
    }
    html = html + '<section class="todo-quadrant is-' + todoEscapeHtml(groupInfo.key) + '">';
    html = html + '<div class="todo-quadrant-head">';
    html = html + '<h2 class="todo-quadrant-title">' + todoEscapeHtml(groupInfo.name) + "</h2>";
    html = html + '<span class="todo-quadrant-count">' + count + " việc</span>";
    html = html + "</div>";
    html = html + '<div class="todo-quadrant-body">' + itemsHtml + "</div>";
    html = html + "</section>";
  }
  const board = document.querySelector("#todo-board");
  board.innerHTML = html;
  if (todoView === "list") {
    board.classList.add("todo-list-view");
  } else {
    board.classList.remove("todo-list-view");
  }
  if (visibleGroupCount === 1) {
    board.classList.add("todo-single-quadrant");
  } else {
    board.classList.remove("todo-single-quadrant");
  }
  const checks = board.querySelectorAll("[data-check-id]");
  for (let c = 0; c < checks.length; c++) {
    checks[c].addEventListener("change", function () {
      const taskId = this.getAttribute("data-check-id");
      window.RVState.toggleTaskDone(taskId);
      todoRender();
    });
  }
  const items = board.querySelectorAll("[data-task-id]");
  for (let m = 0; m < items.length; m++) {
    items[m].addEventListener("click", function () {
      const taskId = this.getAttribute("data-task-id");
      window.RVModals.openTaskDetailModal(taskId);
    });
  }
}

function todoRender() {
  const state = todoLoadState();
  todoFillGoalFilter(state);
  todoRenderLists(state);
  todoRenderBoard(state);
}

function todoSetView(viewMode) {
  todoView = viewMode;
  const listBtn = document.querySelector("#todo-view-list");
  const gridBtn = document.querySelector("#todo-view-grid");
  if (viewMode === "list") {
    listBtn.classList.add("is-active");
    listBtn.setAttribute("aria-pressed", "true");
    gridBtn.classList.remove("is-active");
    gridBtn.setAttribute("aria-pressed", "false");
  } else {
    gridBtn.classList.add("is-active");
    gridBtn.setAttribute("aria-pressed", "true");
    listBtn.classList.remove("is-active");
    listBtn.setAttribute("aria-pressed", "false");
  }
  todoRenderBoard(todoLoadState());
}

function todoResetFilters() {
  document.querySelector("#todo-search").value = "";
  document.querySelector("#todo-filter-quadrant").value = "all";
  document.querySelector("#todo-filter-status").value = "all";
  document.querySelector("#todo-filter-goal").value = "all";
  todoRenderBoard(todoLoadState());
}

function todoCreateList() {
  const input = document.querySelector("#todo-new-list");
  const name = input.value.trim();
  if (name === "") {
    todoShowListError("Vui lòng nhập tên danh sách trước khi tạo.");
    input.focus();
    return;
  }
  const state = todoLoadState();
  const normalizedName = name.toLowerCase();
  for (let i = 0; i < state.lists.length; i++) {
    const existingList = state.lists[i];
    if (!existingList || typeof existingList !== "object") {
      continue;
    }
    const existingName = String(existingList.name || "").trim().toLowerCase();
    const existingGroup = String(existingList.group || "").trim().toLowerCase();
    if (existingName === normalizedName || existingGroup === normalizedName) {
      todoShowListError("Danh sách này đã tồn tại.");
      input.focus();
      return;
    }
  }
  let hasGroup = false;
  for (let j = 0; j < state.groups.length; j++) {
    if (String(state.groups[j] || "").trim().toLowerCase() === normalizedName) {
      hasGroup = true;
    }
  }
  state.lists.push({
    id: "list-" + Date.now(),
    name: name,
    group: name
  });
  if (!hasGroup) {
    state.groups.push(name);
  }
  window.RVState.save(state);
  input.value = "";
  todoHideListError();
  todoRender();
}

document.querySelector("#todo-search").addEventListener("input", function () {
  todoRenderBoard(todoLoadState());
});

document.querySelector("#todo-filter-quadrant").addEventListener("change", function () {
  todoRenderBoard(todoLoadState());
});

document.querySelector("#todo-filter-status").addEventListener("change", function () {
  todoRenderBoard(todoLoadState());
});

document.querySelector("#todo-filter-goal").addEventListener("change", function () {
  todoRenderBoard(todoLoadState());
});

document.querySelector("#todo-reset-filters").addEventListener("click", todoResetFilters);

document.querySelector("#todo-view-list").addEventListener("click", function () {
  todoSetView("list");
});

document.querySelector("#todo-view-grid").addEventListener("click", function () {
  todoSetView("grid");
});

document.querySelector("#todo-new-list").addEventListener("input", todoHideListError);

document.querySelector("#todo-new-list").addEventListener("keydown", function (event) {
  if (event.key === "Enter") {
    event.preventDefault();
    todoCreateList();
  }
});

document.querySelector("#todo-create-list").addEventListener("click", todoCreateList);

document.querySelector("#todo-add").addEventListener("click", function () {
  window.RVModals.openTaskModal();
});

window.addEventListener("rv:data-changed", todoRender);
window.addEventListener("storage", todoRender);

todoRender();
