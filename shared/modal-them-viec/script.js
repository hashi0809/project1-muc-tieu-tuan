if (!window.RVState) {
  window.RVState = {
    key: "ro-viec-state-v1",
    load: function () {
      var savedText = localStorage.getItem(window.RVState.key);
      if (!savedText) {
        return { goals: [], tasks: [] };
      }
      try { return JSON.parse(savedText); } catch (e) { return null; }
    }
  };
}

if (!window.RVToast) {
  window.RVToast = {
    show: function (message) {
      console.log(message);
    }
  };
}

var S = window.RVState;
var originalLoad = S.load;
var originalSave = S.save;

function twoDigits(number) {
  if (number < 10) {
    return "0" + number;
  }
  return String(number);
}

function todayStr() {
  var today = new Date();
  var year = today.getFullYear();
  var month = twoDigits(today.getMonth() + 1);
  var day = twoDigits(today.getDate());
  return year + "-" + month + "-" + day;
}

function saveState(state) {
  if (originalSave) {
    return originalSave(state);
  }
  var key = S.key;
  if (!key) {
    key = "ro-viec-state-v1";
  }
  localStorage.setItem(key, JSON.stringify(state));
  return state;
}

function loadStateWithDefaults() {
  var state = originalLoad();
  if (!state) {
    state = {};
  }
  if (!Array.isArray(state.goals)) {
    state.goals = [];
  }
  if (!Array.isArray(state.tasks)) {
    state.tasks = [];
  }
  if (!Array.isArray(state.groups) || state.groups.length === 0) {
    state.groups = ["Học tập", "Công việc", "Cá nhân"];
  }
  if (!Array.isArray(state.importanceLevels) || state.importanceLevels.length === 0) {
    state.importanceLevels = ["Cao", "Rất cao", "Vừa", "Thấp"];
  }
  if (!state.todayDate) {
    state.todayDate = todayStr();
  }
  if (!state.selectedDate) {
    state.selectedDate = state.todayDate;
  }
  if (!state.swapCountByWeek) {
    state.swapCountByWeek = {};
  }
  return state;
}

S.load = loadStateWithDefaults;

if (S.DO_NOW_DAILY_LIMIT === undefined || S.DO_NOW_DAILY_LIMIT === null) {
  S.DO_NOW_DAILY_LIMIT = 3;
}
if (S.MAX_WEEKLY_SWAPS === undefined || S.MAX_WEEKLY_SWAPS === null) {
  S.MAX_WEEKLY_SWAPS = 2;
}

function getQuadrant(task) {
  if (task.important && task.urgent) {
    return "lam-ngay";
  }
  if (task.important) {
    return "len-lich";
  }
  if (task.urgent) {
    return "nho-nguoi-khac";
  }
  return "loai-bo";
}

function getQuadrantLabel(quadrant) {
  if (quadrant === "lam-ngay") {
    return "Làm ngay";
  }
  if (quadrant === "len-lich") {
    return "Lên lịch";
  }
  if (quadrant === "nho-nguoi-khac") {
    return "Nhờ người khác";
  }
  if (quadrant === "loai-bo") {
    return "Loại bỏ";
  }
  return quadrant;
}

function saveDraftTask(draft) {
  var draftToSave = draft;
  if (!draftToSave) {
    draftToSave = {};
  }
  localStorage.setItem("ro-viec-draft-task-v1", JSON.stringify(draftToSave));
}

function loadDraftTask() {
  var savedText = localStorage.getItem("ro-viec-draft-task-v1");
  if (!savedText) {
    return null;
  }
  try { return JSON.parse(savedText); } catch (e) { return null; }
}

function clearDraftTask() {
  localStorage.removeItem("ro-viec-draft-task-v1");
}

function getGoalById(state, id) {
  for (var i = 0; i < state.goals.length; i++) {
    if (state.goals[i].id === id) {
      return state.goals[i];
    }
  }
  return null;
}

function getGoalColorKey(state, id) {
  var goal = getGoalById(state, id);
  if (!goal) {
    return "le";
  }
  if (goal.colorKey) {
    return goal.colorKey;
  }
  return goal.id;
}

function getGoalBadgeText(state, id) {
  var goal = getGoalById(state, id);
  if (!goal) {
    return "Lẻ";
  }
  if (goal.code) {
    return goal.code;
  }
  return "MT";
}

function formatDDMMYYYY(dateStr) {
  var parts = String(dateStr || "").split("-");
  if (parts.length !== 3) {
    return dateStr;
  }
  return parts[2] + "/" + parts[1] + "/" + parts[0];
}

function formatFullDateVi(dateStr) {
  var dayNames = ["Chủ Nhật", "Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy"];
  var date = new Date(dateStr + "T00:00:00");
  if (isNaN(date)) {
    return dateStr;
  }
  return dayNames[date.getDay()] + " " + formatDDMMYYYY(dateStr);
}

function getDayStats(state, dateStr) {
  var dayTasks = [];
  var totalMinutes = 0;
  var doneCount = 0;
  for (var i = 0; i < state.tasks.length; i++) {
    var task = state.tasks[i];
    if (task.date === dateStr) {
      dayTasks.push(task);
      var minutes = Number(task.minutes);
      if (minutes) {
        totalMinutes = totalMinutes + minutes;
      }
      if (task.done) {
        doneCount = doneCount + 1;
      }
    }
  }
  var overloadBy = totalMinutes - 240;
  if (overloadBy < 0) {
    overloadBy = 0;
  }
  return {
    date: dateStr,
    tasks: dayTasks,
    count: dayTasks.length,
    doneCount: doneCount,
    totalMinutes: totalMinutes,
    overload: totalMinutes > 240,
    overloadBy: overloadBy
  };
}

function getDoNowTasksOnDate(state, dateStr, excludeId) {
  var result = [];
  for (var i = 0; i < state.tasks.length; i++) {
    var task = state.tasks[i];
    var sameDate = task.date === dateStr;
    var notExcluded = task.id !== excludeId;
    var isDoNow = getQuadrant(task) === "lam-ngay";
    if (sameDate && notExcluded && isDoNow && !task.done) {
      result.push(task);
    }
  }
  return result;
}

function getMondayKey(dateStr) {
  var date = new Date(dateStr + "T00:00:00");
  var daysFromMonday = (date.getDay() + 6) % 7;
  date.setDate(date.getDate() - daysFromMonday);
  var year = date.getFullYear();
  var month = twoDigits(date.getMonth() + 1);
  var day = twoDigits(date.getDate());
  return year + "-" + month + "-" + day;
}

function getSwapCountForDate(state, dateStr) {
  var mondayKey = getMondayKey(dateStr);
  var count = state.swapCountByWeek[mondayKey];
  if (!count) {
    count = 0;
  }
  return count;
}

function findGoalByName(state, name) {
  var wantedName = name.trim().toLowerCase();
  for (var i = 0; i < state.goals.length; i++) {
    var goalName = state.goals[i].name || "";
    if (goalName.trim().toLowerCase() === wantedName) {
      return state.goals[i];
    }
  }
  return null;
}

function findEmptyGoalSlot(state) {
  for (var i = 0; i < state.goals.length; i++) {
    var goalName = state.goals[i].name || "";
    if (goalName.trim() === "") {
      return state.goals[i];
    }
  }
  return null;
}

function createGoalInline(name) {
  var trimmedName = String(name || "").trim();
  if (trimmedName === "") {
    return null;
  }
  var state = S.load();
  var existingGoal = findGoalByName(state, trimmedName);
  if (existingGoal) {
    return existingGoal;
  }
  var slot = findEmptyGoalSlot(state);
  if (!slot) {
    if (state.goals.length >= 3) {
      return null;
    }
    var nextNumber = state.goals.length + 1;
    slot = {
      id: "mt" + nextNumber,
      code: "MT" + nextNumber,
      name: "",
      budgetMinutes: 250,
      colorKey: "mt" + nextNumber
    };
    state.goals.push(slot);
  }
  slot.name = trimmedName;
  if (!slot.budgetMinutes) {
    slot.budgetMinutes = 250;
  }
  saveState(state);
  return slot;
}

function copyObject(source) {
  var copy = {};
  for (var key in source) {
    copy[key] = source[key];
  }
  return copy;
}

function addOrUpdateTask(payload, swapId) {
  var state = S.load();

  if (payload.group && state.groups.indexOf(payload.group) === -1) {
    state.groups.push(payload.group);
  }
  if (payload.group) {
    if (!Array.isArray(state.lists)) state.lists = [];
    var hasList = false;
    for (var li = 0; li < state.lists.length; li++) {
      var ln = typeof state.lists[li] === "string" ? state.lists[li] : state.lists[li].name;
      if (ln === payload.group) hasList = true;
    }
    if (!hasList) state.lists.push({ id: "list-" + Date.now(), name: payload.group, group: payload.group });
  }
  if (payload.importanceLabel && state.importanceLevels.indexOf(payload.importanceLabel) === -1) {
    state.importanceLevels.push(payload.importanceLabel);
  }

  if (swapId) {
    var mondayKey = getMondayKey(payload.date);
    var usedSwaps = state.swapCountByWeek[mondayKey];
    if (!usedSwaps) {
      usedSwaps = 0;
    }
    state.swapCountByWeek[mondayKey] = usedSwaps + 1;
    for (var i = 0; i < state.tasks.length; i++) {
      if (state.tasks[i].id === swapId) {
        state.tasks[i].urgent = false;
      }
    }
  }

  var task = copyObject(payload);
  var minutes = Number(payload.minutes);
  if (!minutes) {
    minutes = 30;
  }
  task.minutes = minutes;

  var foundIndex = -1;
  for (var j = 0; j < state.tasks.length; j++) {
    if (state.tasks[j].id === task.id) {
      foundIndex = j;
    }
  }

  if (foundIndex >= 0) {
    var updatedTask = copyObject(state.tasks[foundIndex]);
    for (var key in task) {
      updatedTask[key] = task[key];
    }
    state.tasks[foundIndex] = updatedTask;
  } else {
    if (!task.id) {
      task.id = "task-" + Date.now();
    }
    if (task.done) {
      task.done = true;
    } else {
      task.done = false;
    }
    state.tasks.push(task);
  }

  saveState(state);
  return state;
}

function toggleTaskDone(id) {
  var state = S.load();
  for (var i = 0; i < state.tasks.length; i++) {
    if (state.tasks[i].id === id) {
      state.tasks[i].done = !state.tasks[i].done;
    }
  }
  return saveState(state);
}

function deleteTask(id) {
  var state = S.load();
  var remainingTasks = [];
  for (var i = 0; i < state.tasks.length; i++) {
    if (state.tasks[i].id !== id) {
      remainingTasks.push(state.tasks[i]);
    }
  }
  state.tasks = remainingTasks;
  return saveState(state);
}

if (!S.getQuadrant) {
  S.getQuadrant = getQuadrant;
}
if (!S.getQuadrantLabel) {
  S.getQuadrantLabel = getQuadrantLabel;
}
if (!S.saveDraftTask) {
  S.saveDraftTask = saveDraftTask;
}
if (!S.loadDraftTask) {
  S.loadDraftTask = loadDraftTask;
}
if (!S.clearDraftTask) {
  S.clearDraftTask = clearDraftTask;
}
if (!S.getGoalById) {
  S.getGoalById = getGoalById;
}
if (!S.getGoalColorKey) {
  S.getGoalColorKey = getGoalColorKey;
}
if (!S.getGoalBadgeText) {
  S.getGoalBadgeText = getGoalBadgeText;
}
if (!S.formatDDMMYYYY) {
  S.formatDDMMYYYY = formatDDMMYYYY;
}
if (!S.formatFullDateVi) {
  S.formatFullDateVi = formatFullDateVi;
}
if (!S.getDayStats) {
  S.getDayStats = getDayStats;
}
if (!S.getDoNowTasksOnDate) {
  S.getDoNowTasksOnDate = getDoNowTasksOnDate;
}
if (!S.getSwapCountForDate) {
  S.getSwapCountForDate = getSwapCountForDate;
}
if (!S.createGoalInline) {
  S.createGoalInline = createGoalInline;
}
if (!S.addOrUpdateTask) {
  S.addOrUpdateTask = addOrUpdateTask;
}
if (!S.toggleTaskDone) {
  S.toggleTaskDone = toggleTaskDone;
}
if (!S.deleteTask) {
  S.deleteTask = deleteTask;
}

var modalRootId = "rv-modals-root";
var activeBackdrop = null;
var currentFormMode = "create";
var currentEditTaskId = null;
var pendingTaskPayload = null;
var selectedSwapTaskId = null;
var currentDetailTaskId = null;
var currentDayPopupDate = null;

function escapeHtml(text) {
  var result = "";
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

function ensureRoot() {
  var root = document.getElementById(modalRootId);
  if (!root) {
    root = document.createElement("div");
    root.id = modalRootId;
    document.body.appendChild(root);
  }
  if (!root.dataset.initialized) {
    root.dataset.initialized = "1";
    root.innerHTML = buildModalMarkup();
    bindEvents(root);
  }
  return root;
}

function buildModalMarkup() {
  return (
    '<div class="rv-modal-backdrop" id="rv-task-modal-backdrop" hidden>' +
      '<div class="rv-modal" role="dialog" aria-modal="true" aria-labelledby="rv-task-modal-title">' +
        '<div class="rv-modal-header">' +
          '<h2 class="rv-modal-title" id="rv-task-modal-title">Thêm việc</h2>' +
          '<button type="button" class="rv-modal-close" id="rv-task-modal-close" aria-label="Đóng">×</button>' +
        '</div>' +
        '<div class="rv-modal-body" id="rv-task-form-view">' +
          '<div class="rv-form-error" id="rv-task-form-error" hidden></div>' +
          '<div class="rv-field">' +
            '<label class="rv-label" for="rv-input-name">Tên việc</label>' +
            '<input class="rv-input" id="rv-input-name" type="text" placeholder="Ví dụ: Làm bài tập Xác suất" maxlength="120">' +
          '</div>' +
          '<div class="rv-field">' +
            '<label class="rv-label" for="rv-input-group">Nhóm việc</label>' +
            '<input class="rv-input" id="rv-input-group" type="text" list="rv-group-datalist" placeholder="Chọn hoặc gõ nhóm việc mới">' +
            '<datalist id="rv-group-datalist"></datalist>' +
          '</div>' +
          '<div class="rv-field">' +
            '<label class="rv-label" for="rv-select-goal">Mục tiêu (tùy chọn)</label>' +
            '<select class="rv-select" id="rv-select-goal"></select>' +
            '<div class="rv-inline-create" id="rv-goal-inline-wrap" hidden>' +
              '<input class="rv-input" id="rv-input-new-goal" type="text" placeholder="Nhập tên mục tiêu mới...">' +
              '<button type="button" class="rv-btn-secondary" id="rv-btn-create-goal">Tạo</button>' +
            '</div>' +
          '</div>' +
          '<div class="rv-field-row">' +
            '<div>' +
              '<span class="rv-label">Quan trọng?</span>' +
              '<div class="rv-toggle-pair">' +
                '<button type="button" class="rv-toggle-btn is-active" data-toggle="important" data-val="true">Có</button>' +
                '<button type="button" class="rv-toggle-btn" data-toggle="important" data-val="false">Không</button>' +
              '</div>' +
            '</div>' +
            '<div>' +
              '<span class="rv-label">Gấp?</span>' +
              '<div class="rv-toggle-pair">' +
                '<button type="button" class="rv-toggle-btn is-active" data-toggle="urgent" data-val="true">Có</button>' +
                '<button type="button" class="rv-toggle-btn" data-toggle="urgent" data-val="false">Không</button>' +
              '</div>' +
            '</div>' +
          '</div>' +
          '<div class="rv-field-row">' +
            '<div>' +
              '<label class="rv-label" for="rv-input-importance">Mức quan trọng</label>' +
              '<input class="rv-input" id="rv-input-importance" type="text" list="rv-importance-datalist" placeholder="Ví dụ: Cao, Rất cao">' +
              '<datalist id="rv-importance-datalist"></datalist>' +
            '</div>' +
            '<div>' +
              '<label class="rv-label" for="rv-input-minutes">Thời gian (phút)</label>' +
              '<input class="rv-input" id="rv-input-minutes" type="number" min="1" max="720" value="30">' +
            '</div>' +
          '</div>' +
          '<div class="rv-quadrant-preview">Phân loại: <span id="rv-quadrant-preview-text">Làm ngay</span></div>' +
          '<div class="rv-field">' +
            '<label class="rv-label" for="rv-input-datetime">Ngày và giờ làm</label>' +
            '<input class="rv-input" id="rv-input-datetime" type="datetime-local">' +
          '</div>' +
          '<div class="rv-field">' +
            '<label class="rv-label" for="rv-input-notes">Ghi chú (tùy chọn)</label>' +
            '<input class="rv-input" id="rv-input-notes" type="text" placeholder="Ghi chú thêm cho việc này">' +
          '</div>' +
        '</div>' +
        '<div class="rv-modal-body" id="rv-task-swap-view" hidden>' +
          '<p class="rv-swap-desc" id="rv-swap-desc">Chọn một việc trong Làm ngay để chuyển xuống Lên lịch, nhường chỗ cho việc mới.</p>' +
          '<div class="rv-form-error" id="rv-swap-error" hidden></div>' +
          '<div class="rv-swap-list" id="rv-swap-list"></div>' +
        '</div>' +
        '<div class="rv-modal-footer" id="rv-task-form-footer">' +
          '<button type="button" class="rv-btn-secondary" id="rv-task-cancel">Hủy</button>' +
          '<button type="button" class="rv-btn-primary" id="rv-task-save">Lưu việc</button>' +
        '</div>' +
        '<div class="rv-modal-footer" id="rv-task-swap-footer" hidden>' +
          '<button type="button" class="rv-btn-secondary" id="rv-swap-cancel">Hủy</button>' +
          '<button type="button" class="rv-btn-primary" id="rv-swap-confirm">Hoán đổi</button>' +
        '</div>' +
      '</div>' +
    '</div>' +

    '<div class="rv-modal-backdrop" id="rv-detail-modal-backdrop" hidden>' +
      '<div class="rv-modal" role="dialog" aria-modal="true" aria-labelledby="rv-detail-title">' +
        '<div class="rv-modal-header">' +
          '<h2 class="rv-modal-title" id="rv-detail-title">Chi tiết việc</h2>' +
          '<button type="button" class="rv-modal-close" id="rv-detail-close" aria-label="Đóng">×</button>' +
        '</div>' +
        '<div class="rv-modal-body">' +
          '<div class="rv-detail-list" id="rv-detail-rows"></div>' +
        '</div>' +
        '<div class="rv-modal-footer is-split">' +
          '<button type="button" class="rv-btn-danger-outline" id="rv-detail-delete">Xóa</button>' +
          '<div style="display:flex;gap:12px;">' +
            '<button type="button" class="rv-btn-soft" id="rv-detail-edit">Sửa</button>' +
            '<button type="button" class="rv-btn-primary" id="rv-detail-toggle-done">Hoàn thành</button>' +
          '</div>' +
        '</div>' +
      '</div>' +
    '</div>' +

    '<div class="rv-modal-backdrop" id="rv-day-modal-backdrop" hidden>' +
      '<div class="rv-modal" role="dialog" aria-modal="true" aria-labelledby="rv-day-popup-title">' +
        '<div class="rv-modal-header">' +
          '<h2 class="rv-modal-title" id="rv-day-popup-title">Ngày</h2>' +
          '<button type="button" class="rv-modal-close" id="rv-day-popup-close" aria-label="Đóng">×</button>' +
        '</div>' +
        '<div class="rv-modal-body">' +
          '<p class="rv-day-popup-sub" id="rv-day-popup-sub"></p>' +
          '<div class="rv-day-popup-list" id="rv-day-popup-list"></div>' +
        '</div>' +
        '<div class="rv-modal-footer">' +
          '<button type="button" class="rv-btn-secondary" id="rv-day-popup-dong">Đóng</button>' +
          '<button type="button" class="rv-btn-primary" id="rv-day-popup-add">+ Thêm việc</button>' +
        '</div>' +
      '</div>' +
    '</div>'
  );
}


function dispatchDataChanged() {
  window.dispatchEvent(new CustomEvent("rv:data-changed"));
}

function buildOptionList(values) {
  var html = "";
  for (var i = 0; i < values.length; i++) {
    html = html + '<option value="' + escapeHtml(values[i]) + '"></option>';
  }
  return html;
}

function getActiveGoals(state) {
  var activeGoals = [];
  for (var i = 0; i < state.goals.length; i++) {
    var goal = state.goals[i];
    if (goal && goal.name && goal.name.trim().length > 0) {
      activeGoals.push(goal);
    }
  }
  return activeGoals;
}

function populateDropdowns(state) {
  var groupList = document.getElementById("rv-group-datalist");
  groupList.innerHTML = buildOptionList(state.groups);

  var importanceList = document.getElementById("rv-importance-datalist");
  importanceList.innerHTML = buildOptionList(state.importanceLevels);

  var activeGoals = getActiveGoals(state);
  var optionsHtml = "";
  for (var i = 0; i < activeGoals.length; i++) {
    var goal = activeGoals[i];
    optionsHtml = optionsHtml + '<option value="' + escapeHtml(goal.id) + '">';
    optionsHtml = optionsHtml + escapeHtml(goal.code + " — " + goal.name);
    optionsHtml = optionsHtml + "</option>";
  }
  optionsHtml = optionsHtml + '<option value="">Không gắn mục tiêu (Việc lẻ)</option>';
  if (activeGoals.length < 3) {
    optionsHtml = optionsHtml + '<option value="__new__">+ Gõ tạo mục tiêu mới...</option>';
  }
  document.getElementById("rv-select-goal").innerHTML = optionsHtml;
}

function readToggleValue(toggleName) {
  var selector = '#rv-task-modal-backdrop [data-toggle="' + toggleName + '"].is-active';
  var activeButton = document.querySelector(selector);
  if (!activeButton) {
    return true;
  }
  return activeButton.dataset.val === "true";
}

function readFormState() {
  var dateTimeValue = document.getElementById("rv-input-datetime").value;
  var dateParts = dateTimeValue.split("T");
  var date = "";
  var time = "09:00";
  if (dateParts[0]) {
    date = dateParts[0];
  }
  if (dateParts[1]) {
    time = dateParts[1];
  }
  return {
    name: document.getElementById("rv-input-name").value,
    group: document.getElementById("rv-input-group").value,
    goalId: document.getElementById("rv-select-goal").value,
    important: readToggleValue("important"),
    urgent: readToggleValue("urgent"),
    importanceLabel: document.getElementById("rv-input-importance").value,
    minutes: document.getElementById("rv-input-minutes").value,
    date: date,
    time: time,
    notes: document.getElementById("rv-input-notes").value
  };
}

function setToggleButtons(toggleName, value) {
  var selector = '#rv-task-modal-backdrop [data-toggle="' + toggleName + '"]';
  var buttons = document.querySelectorAll(selector);
  for (var i = 0; i < buttons.length; i++) {
    if (buttons[i].dataset.val === String(value)) {
      buttons[i].classList.add("is-active");
    } else {
      buttons[i].classList.remove("is-active");
    }
  }
}

function applyToggleUI(important, urgent) {
  setToggleButtons("important", important);
  setToggleButtons("urgent", urgent);
  var quadrant = S.getQuadrant({ important: important, urgent: urgent });
  var preview = document.getElementById("rv-quadrant-preview-text");
  preview.textContent = S.getQuadrantLabel(quadrant);
}

function persistDraftIfCreate() {
  if (currentFormMode === "create") {
    S.saveDraftTask(readFormState());
  }
}

function showFormView() {
  var title = document.getElementById("rv-task-modal-title");
  if (currentFormMode === "edit") {
    title.textContent = "Sửa việc";
  } else {
    title.textContent = "Thêm việc";
  }
  document.getElementById("rv-task-form-view").hidden = false;
  document.getElementById("rv-task-form-footer").hidden = false;
  document.getElementById("rv-task-swap-view").hidden = true;
  document.getElementById("rv-task-swap-footer").hidden = true;
  document.getElementById("rv-task-form-error").hidden = true;
}

function showSwapView(doNowTasks, dateStr) {
  var state = S.load();
  var swapsUsed = S.getSwapCountForDate(state, dateStr);
  var swapsLeft = S.MAX_WEEKLY_SWAPS - swapsUsed;
  if (swapsLeft < 0) {
    swapsLeft = 0;
  }

  document.getElementById("rv-task-modal-title").textContent = "Làm ngay đang đầy";
  document.getElementById("rv-task-form-view").hidden = true;
  document.getElementById("rv-task-form-footer").hidden = true;
  document.getElementById("rv-task-swap-view").hidden = false;
  document.getElementById("rv-task-swap-footer").hidden = false;

  var errorBox = document.getElementById("rv-swap-error");
  var description = document.getElementById("rv-swap-desc");
  var confirmButton = document.getElementById("rv-swap-confirm");

  if (swapsLeft <= 0) {
    description.textContent =
      "Ngày " + S.formatDDMMYYYY(dateStr) +
      " đã đủ 3/3 việc Làm ngay và bạn đã dùng hết 2/2 lượt hoán đổi trong tuần.";
    errorBox.textContent = 'Hãy quay lại đổi sang "Lên lịch" hoặc chọn ngày khác.';
    errorBox.hidden = false;
    confirmButton.disabled = true;
  } else {
    description.textContent =
      "Chọn một việc trong Làm ngay để chuyển xuống Lên lịch, nhường chỗ cho việc mới. (Còn " +
      swapsLeft + "/" + S.MAX_WEEKLY_SWAPS + " lượt hoán đổi tuần này)";
    errorBox.hidden = true;
    confirmButton.disabled = false;
  }

  if (doNowTasks.length > 0) {
    selectedSwapTaskId = doNowTasks[0].id;
  } else {
    selectedSwapTaskId = null;
  }
  renderSwapList(doNowTasks);
}

function renderSwapList(doNowTasks) {
  var list = document.getElementById("rv-swap-list");
  var html = "";
  for (var i = 0; i < doNowTasks.length; i++) {
    var task = doNowTasks[i];
    var selectedClass = "";
    var checkMark = "";
    if (task.id === selectedSwapTaskId) {
      selectedClass = " is-selected";
      checkMark = "✓";
    }
    html = html + '<button type="button" class="rv-swap-option' + selectedClass + '"';
    html = html + ' data-swap-id="' + escapeHtml(task.id) + '">';
    html = html + '<span class="rv-swap-radio">' + checkMark + "</span>";
    html = html + '<span class="rv-swap-title">' + escapeHtml(task.name) + "</span>";
    html = html + '<span class="rv-swap-meta">' + escapeHtml(task.minutes + " phút") + "</span>";
    html = html + "</button>";
  }
  list.innerHTML = html;

  var buttons = list.querySelectorAll("[data-swap-id]");
  for (var j = 0; j < buttons.length; j++) {
    buttons[j].addEventListener("click", function () {
      selectedSwapTaskId = this.dataset.swapId;
      renderSwapList(doNowTasks);
    });
  }
}

function closeBackdrop(backdrop) {
  if (!backdrop) {
    return;
  }
  if (backdrop.id === "rv-task-modal-backdrop") {
    persistDraftIfCreate();
  }
  backdrop.hidden = true;
  if (activeBackdrop === backdrop) {
    activeBackdrop = null;
  }
}

function openBackdrop(backdrop) {
  if (activeBackdrop && activeBackdrop !== backdrop) {
    closeBackdrop(activeBackdrop);
  }
  backdrop.hidden = false;
  activeBackdrop = backdrop;
}

function findFirstActiveGoal(state) {
  var activeGoals = getActiveGoals(state);
  if (activeGoals.length > 0) {
    return activeGoals[0];
  }
  return null;
}

function openTaskModal(options) {
  ensureRoot();
  var state = S.load();
  populateDropdowns(state);

  if (!options) {
    options = {};
  }
  if (options.task) {
    currentFormMode = "edit";
    currentEditTaskId = options.task.id;
  } else {
    currentFormMode = "create";
    currentEditTaskId = null;
  }
  pendingTaskPayload = null;

  var draft = null;
  if (currentFormMode === "create") {
    draft = S.loadDraftTask();
  }
  var source = options.task;
  if (!source) {
    source = draft;
  }
  if (!source) {
    source = {};
  }

  document.getElementById("rv-input-name").value = source.name || "";
  var groupValue = options.group || source.group;
  if (!groupValue) {
    groupValue = state.groups[0];
  }
  if (!groupValue) {
    groupValue = "Học tập";
  }
  document.getElementById("rv-input-group").value = groupValue;

  var defaultGoalId = "";
  if (options.task) {
    defaultGoalId = options.task.goalId || "";
  } else if (draft && draft.goalId !== undefined) {
    defaultGoalId = draft.goalId;
  } else {
    var firstGoal = findFirstActiveGoal(state);
    if (firstGoal) {
      defaultGoalId = firstGoal.id;
    }
  }
  document.getElementById("rv-select-goal").value = defaultGoalId;
  document.getElementById("rv-goal-inline-wrap").hidden = true;

  var important = true;
  if (source.important !== undefined) {
    important = !!source.important;
  }
  var urgent = true;
  if (source.urgent !== undefined) {
    urgent = !!source.urgent;
  }
  applyToggleUI(important, urgent);

  var importanceLabel = source.importanceLabel;
  if (!importanceLabel) {
    if (important) {
      importanceLabel = "Cao";
    } else {
      importanceLabel = "Thấp";
    }
  }
  var impEl = document.getElementById("rv-input-importance");
  impEl.value = importanceLabel;
  delete impEl.dataset.edited;
  document.getElementById("rv-input-minutes").value = source.minutes || 30;

  var dateValue = options.date;
  if (!dateValue) {
    dateValue = source.date;
  }
  if (!dateValue) {
    dateValue = state.selectedDate;
  }
  if (!dateValue) {
    dateValue = state.todayDate;
  }
  var timeValue = source.time;
  if (!timeValue) {
    timeValue = "09:00";
  }
  document.getElementById("rv-input-datetime").value = dateValue + "T" + timeValue;
  document.getElementById("rv-input-notes").value = source.notes || "";

  showFormView();
  openBackdrop(document.getElementById("rv-task-modal-backdrop"));
  setTimeout(function () {
    document.getElementById("rv-input-name").focus();
  }, 30);
}

function findTaskById(state, id) {
  for (var i = 0; i < state.tasks.length; i++) {
    if (state.tasks[i].id === id) {
      return state.tasks[i];
    }
  }
  return null;
}

function openTaskDetailModal(taskId) {
  ensureRoot();
  var state = S.load();
  var task = findTaskById(state, taskId);
  if (!task) {
    return;
  }

  currentDetailTaskId = taskId;
  var goal = S.getGoalById(state, task.goalId);
  var goalText = "Không gắn mục tiêu (Việc lẻ)";
  if (goal) {
    goalText = goal.code + " — " + goal.name;
  }
  var quadrantLabel = S.getQuadrantLabel(S.getQuadrant(task));
  var timeLabel = task.minutes + " phút";
  if (task.estimateMinutes && Number(task.estimateMinutes) !== Number(task.minutes)) {
    timeLabel = timeLabel + " (ước lượng " + task.estimateMinutes + " phút)";
  }
  var importanceText = task.importanceLabel;
  if (!importanceText) {
    if (task.important) {
      importanceText = "Cao";
    } else {
      importanceText = "Thấp";
    }
  }
  var statusText = "Chưa xong";
  if (task.done) {
    statusText = "Đã xong";
  }
  var dateText = S.formatFullDateVi(task.date);
  if (task.time) {
    dateText = dateText + " · " + task.time;
  }

  document.getElementById("rv-detail-title").textContent = task.name;

  var rows = [
    { key: "Mục tiêu", value: goalText },
    { key: "Nhóm việc", value: task.group || "Chung" },
    { key: "Ngày làm", value: dateText },
    { key: "Thời gian", value: timeLabel },
    { key: "Mức quan trọng", value: importanceText },
    { key: "Phân loại", value: quadrantLabel },
    { key: "Trạng thái", value: statusText }
  ];
  if (task.notes) {
    rows.push({ key: "Ghi chú", value: task.notes });
  }

  var html = "";
  for (var i = 0; i < rows.length; i++) {
    html = html + '<div class="rv-detail-row">';
    html = html + '<div class="rv-detail-key">' + escapeHtml(rows[i].key) + "</div>";
    html = html + '<div class="rv-detail-val">' + escapeHtml(rows[i].value) + "</div>";
    html = html + "</div>";
  }
  document.getElementById("rv-detail-rows").innerHTML = html;

  var toggleButton = document.getElementById("rv-detail-toggle-done");
  if (task.done) {
    toggleButton.textContent = "Đánh dấu chưa xong";
  } else {
    toggleButton.textContent = "Hoàn thành";
  }

  openBackdrop(document.getElementById("rv-detail-modal-backdrop"));
}

function renderDayPopupBody(dateStr) {
  var state = S.load();
  var dayStats = S.getDayStats(state, dateStr);
  document.getElementById("rv-day-popup-title").textContent = S.formatFullDateVi(dateStr);

  var overloadPart = "";
  if (dayStats.overload) {
    overloadPart = ' · <span class="is-overload">Quá tải</span>';
  }
  var subText = dayStats.count + " việc · " + dayStats.totalMinutes + " phút";
  subText = subText + overloadPart;
  subText = subText + " · Đã xong " + dayStats.doneCount + "/" + dayStats.count;
  document.getElementById("rv-day-popup-sub").innerHTML = subText;

  var list = document.getElementById("rv-day-popup-list");
  if (dayStats.tasks.length === 0) {
    list.innerHTML =
      '<div class="rv-empty-box">Chưa có việc nào trong ngày này. Bấm "+ Thêm việc" để lên lịch.</div>';
    return;
  }

  var html = "";
  for (var i = 0; i < dayStats.tasks.length; i++) {
    var task = dayStats.tasks[i];
    var colorKey = S.getGoalColorKey(state, task.goalId);
    var badgeText = S.getGoalBadgeText(state, task.goalId);
    var quadrantLabel = S.getQuadrantLabel(S.getQuadrant(task));
    var importanceText = task.importanceLabel;
    if (!importanceText) {
      if (task.important) {
        importanceText = "Cao";
      } else {
        importanceText = "Thấp";
      }
    }
    var statusText = "Chưa xong";
    var checkClass = "";
    var checkMark = "";
    var nameClass = "";
    if (task.done) {
      statusText = "Đã xong";
      checkClass = " is-checked";
      checkMark = "✓";
      nameClass = " is-done";
    }
    var groupText = task.group;
    if (!groupText) {
      groupText = "Chung";
    }
    var metaText = groupText + " · " + quadrantLabel + " · Ưu tiên " + importanceText + " · " + statusText;

    html = html + '<div class="rv-day-popup-item" data-popup-task-id="' + escapeHtml(task.id) + '">';
    html = html + '<span class="rv-day-popup-bar is-' + colorKey + '"></span>';
    html = html + '<button type="button" class="rv-check-circle' + checkClass + '"';
    html = html + ' data-popup-toggle="' + escapeHtml(task.id) + '" aria-label="Đánh dấu xong">';
    html = html + checkMark + "</button>";
    html = html + '<span class="rv-day-popup-dur">' + escapeHtml(task.minutes + " phút") + "</span>";
    html = html + '<div class="rv-day-popup-info">';
    html = html + '<div class="rv-day-popup-name' + nameClass + '">' + escapeHtml(task.name) + "</div>";
    html = html + '<div class="rv-day-popup-meta">';
    html = html + '<span class="rv-goal-chip is-' + colorKey + '">' + escapeHtml(badgeText) + "</span>";
    html = html + "<span>" + escapeHtml(metaText) + "</span>";
    html = html + "</div>";
    html = html + "</div>";
    html = html + "</div>";
  }
  list.innerHTML = html;

  var toggleButtons = list.querySelectorAll("[data-popup-toggle]");
  for (var j = 0; j < toggleButtons.length; j++) {
    toggleButtons[j].addEventListener("click", function (event) {
      event.stopPropagation();
      S.toggleTaskDone(this.dataset.popupToggle);
      renderDayPopupBody(dateStr);
      dispatchDataChanged();
    });
  }

  var taskRows = list.querySelectorAll("[data-popup-task-id]");
  for (var k = 0; k < taskRows.length; k++) {
    taskRows[k].addEventListener("click", function () {
      openTaskDetailModal(this.dataset.popupTaskId);
    });
  }
}

function openDayPopupModal(dateStr) {
  ensureRoot();
  currentDayPopupDate = dateStr;
  renderDayPopupBody(dateStr);
  openBackdrop(document.getElementById("rv-day-modal-backdrop"));
}

function bindToggleButtons(root) {
  var toggleButtons = root.querySelectorAll("[data-toggle]");
  for (var i = 0; i < toggleButtons.length; i++) {
    toggleButtons[i].addEventListener("click", function () {
      var groupName = this.dataset.toggle;
      var sameGroupButtons = root.querySelectorAll('[data-toggle="' + groupName + '"]');
      for (var j = 0; j < sameGroupButtons.length; j++) {
        if (sameGroupButtons[j] === this) {
          sameGroupButtons[j].classList.add("is-active");
        } else {
          sameGroupButtons[j].classList.remove("is-active");
        }
      }
      var form = readFormState();
      applyToggleUI(form.important, form.urgent);
      var importanceInput = document.getElementById("rv-input-importance");
      if (!importanceInput.dataset.edited) {
        if (form.important) {
          importanceInput.value = "Cao";
        } else {
          importanceInput.value = "Thấp";
        }
      }
    });
  }

  document.getElementById("rv-input-importance").addEventListener("input", function () {
    this.dataset.edited = "1";
    var label = this.value.trim().toLowerCase();
    if (label === "cao" || label === "rất cao") {
      setToggleButtons("important", true);
    } else if (label === "thấp" || label === "vừa") {
      setToggleButtons("important", false);
    }
    var form = readFormState();
    applyToggleUI(form.important, form.urgent);
  });
}

function bindGoalSelect() {
  var goalSelect = document.getElementById("rv-select-goal");
  var inlineWrap = document.getElementById("rv-goal-inline-wrap");

  goalSelect.addEventListener("change", function () {
    if (goalSelect.value === "__new__") {
      inlineWrap.hidden = false;
      document.getElementById("rv-input-new-goal").focus();
    } else {
      inlineWrap.hidden = true;
    }
  });

  document.getElementById("rv-btn-create-goal").addEventListener("click", function () {
    var input = document.getElementById("rv-input-new-goal");
    if (!input.value.trim()) {
      window.RVToast.show("Nhập tên mục tiêu mới đã.");
      return;
    }
    var createdGoal = S.createGoalInline(input.value);
    if (!createdGoal) {
      window.RVToast.show("Đã đạt tối đa 3 mục tiêu trong tuần.");
      return;
    }
    input.value = "";
    inlineWrap.hidden = true;
    populateDropdowns(S.load());
    goalSelect.value = createdGoal.id;
    window.RVToast.show("Đã tạo mục tiêu " + createdGoal.code);
    dispatchDataChanged();
  });
}

function showFormError(message) {
  var errorBox = document.getElementById("rv-task-form-error");
  errorBox.textContent = message;
  errorBox.hidden = false;
}

function saveTaskFromForm(taskBackdrop) {
  var form = readFormState();
  var errorBox = document.getElementById("rv-task-form-error");
  var trimmedName = form.name.trim();
  var minutes = Number(form.minutes);

  if (trimmedName === "") {
    showFormError("Vui lòng nhập tên việc.");
    return;
  }
  if (!form.date) {
    showFormError("Vui lòng chọn ngày làm việc.");
    return;
  }
  if (!minutes || minutes < 1 || minutes > 720) {
    showFormError("Thời gian thực hiện phải từ 1 đến 720 phút.");
    return;
  }
  errorBox.hidden = true;

  var goalId = form.goalId;
  if (goalId === "__new__" || goalId === "") {
    goalId = null;
  }
  var groupName = form.group.trim();
  if (groupName === "") {
    groupName = "Chung";
  }
  var importanceLabel = form.importanceLabel.trim();
  if (importanceLabel === "") {
    if (form.important) {
      importanceLabel = "Cao";
    } else {
      importanceLabel = "Thấp";
    }
  }
  var timeValue = form.time;
  if (!timeValue) {
    timeValue = "09:00";
  }

  var payload = {
    id: currentEditTaskId,
    name: trimmedName,
    group: groupName,
    goalId: goalId,
    important: form.important,
    urgent: form.urgent,
    importanceLabel: importanceLabel,
    minutes: Math.round(minutes),
    date: form.date,
    time: timeValue,
    notes: form.notes.trim()
  };
  if (!payload.id) {
    payload.id = undefined;
  }

  var targetQuadrant = S.getQuadrant(payload);
  if (targetQuadrant === "lam-ngay") {
    var state = S.load();
    var existingDoNow = S.getDoNowTasksOnDate(state, payload.date, payload.id);
    if (existingDoNow.length >= S.DO_NOW_DAILY_LIMIT) {
      pendingTaskPayload = payload;
      showSwapView(existingDoNow, payload.date);
      return;
    }
  }

  S.addOrUpdateTask(payload, null);
  if (currentFormMode === "create") {
    S.clearDraftTask();
  }
  taskBackdrop.hidden = true;
  activeBackdrop = null;
  if (currentFormMode === "edit") {
    window.RVToast.show("Đã cập nhật việc.");
  } else {
    window.RVToast.show("Đã thêm việc mới.");
  }
  dispatchDataChanged();
}

function confirmSwap(taskBackdrop) {
  if (!pendingTaskPayload || !selectedSwapTaskId) {
    return;
  }
  S.addOrUpdateTask(pendingTaskPayload, selectedSwapTaskId);
  if (currentFormMode === "create") {
    S.clearDraftTask();
  }
  pendingTaskPayload = null;
  taskBackdrop.hidden = true;
  activeBackdrop = null;
  window.RVToast.show("Đã hoán đổi và lưu việc mới.");
  dispatchDataChanged();
}

function bindTaskModalButtons(taskBackdrop) {
  document.getElementById("rv-task-modal-close").addEventListener("click", function () {
    closeBackdrop(taskBackdrop);
  });
  document.getElementById("rv-task-cancel").addEventListener("click", function () {
    closeBackdrop(taskBackdrop);
  });
  document.getElementById("rv-swap-cancel").addEventListener("click", function () {
    showFormView();
  });
  document.getElementById("rv-task-save").addEventListener("click", function () {
    saveTaskFromForm(taskBackdrop);
  });
  document.getElementById("rv-swap-confirm").addEventListener("click", function () {
    confirmSwap(taskBackdrop);
  });
}

function bindDetailModalButtons(detailBackdrop) {
  document.getElementById("rv-detail-close").addEventListener("click", function () {
    closeBackdrop(detailBackdrop);
  });

  document.getElementById("rv-detail-toggle-done").addEventListener("click", function () {
    if (!currentDetailTaskId) {
      return;
    }
    S.toggleTaskDone(currentDetailTaskId);
    closeBackdrop(detailBackdrop);
    window.RVToast.show("Đã cập nhật trạng thái việc.");
    dispatchDataChanged();
  });

  document.getElementById("rv-detail-edit").addEventListener("click", function () {
    var state = S.load();
    var task = findTaskById(state, currentDetailTaskId);
    if (!task) {
      return;
    }
    closeBackdrop(detailBackdrop);
    openTaskModal({ task: task });
  });

  document.getElementById("rv-detail-delete").addEventListener("click", function () {
    if (!currentDetailTaskId) {
      return;
    }
    if (!window.confirm("Xóa việc này?")) return;
    S.deleteTask(currentDetailTaskId);
    closeBackdrop(detailBackdrop);
    window.RVToast.show("Đã xóa việc.");
    dispatchDataChanged();
  });
}

function bindDayPopupButtons(dayBackdrop) {
  document.getElementById("rv-day-popup-close").addEventListener("click", function () {
    closeBackdrop(dayBackdrop);
  });
  document.getElementById("rv-day-popup-dong").addEventListener("click", function () {
    closeBackdrop(dayBackdrop);
  });
  document.getElementById("rv-day-popup-add").addEventListener("click", function () {
    var dateToPrefill = currentDayPopupDate;
    closeBackdrop(dayBackdrop);
    openTaskModal({ date: dateToPrefill });
  });
}

function bindCloseOnOutsideClick(backdrops) {
  for (var i = 0; i < backdrops.length; i++) {
    backdrops[i].addEventListener("click", function (event) {
      if (event.target === this) {
        closeBackdrop(this);
      }
    });
  }

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && activeBackdrop) {
      closeBackdrop(activeBackdrop);
    }
  });
}

function bindEvents(root) {
  var taskBackdrop = document.getElementById("rv-task-modal-backdrop");
  var detailBackdrop = document.getElementById("rv-detail-modal-backdrop");
  var dayBackdrop = document.getElementById("rv-day-modal-backdrop");

  bindToggleButtons(root);
  bindGoalSelect();
  bindTaskModalButtons(taskBackdrop);
  bindDetailModalButtons(detailBackdrop);
  bindDayPopupButtons(dayBackdrop);
  bindCloseOnOutsideClick([taskBackdrop, detailBackdrop, dayBackdrop]);
}

window.RVModals = {
  openTaskModal: openTaskModal,
  openTaskDetailModal: openTaskDetailModal,
  openDayPopupModal: openDayPopupModal,
  hasOpenModal: function () {
    if (activeBackdrop) {
      return true;
    }
    return false;
  }
};
