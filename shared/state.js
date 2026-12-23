var STORAGE_KEY = "ro-viec-state-v1";
var ACTIVE_FOCUS_KEY = "ro-viec-active-focus-v1";

function padNumber(number) {
  if (number < 10) {
    return "0" + number;
  }
  return "" + number;
}

function formatDateString(date) {
  var year = date.getFullYear();
  var month = padNumber(date.getMonth() + 1);
  var day = padNumber(date.getDate());
  return year + "-" + month + "-" + day;
}

function getTodayString() {
  return formatDateString(new Date());
}

function getMondayString() {
  var today = new Date();
  var day = today.getDay();
  if (day === 0) {
    day = 7;
  }
  var monday = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  monday.setDate(today.getDate() - (day - 1));
  return formatDateString(monday);
}

function getSundayString() {
  var today = new Date();
  var day = today.getDay();
  if (day === 0) {
    day = 7;
  }
  var sunday = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  sunday.setDate(today.getDate() + (7 - day));
  return formatDateString(sunday);
}

function getWeekCode() {
  var today = new Date();
  var thursday = new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate(),
  );
  var day = thursday.getDay();
  if (day === 0) {
    day = 7;
  }
  thursday.setDate(thursday.getDate() + 4 - day);
  var yearStart = new Date(thursday.getFullYear(), 0, 1);
  var diffDays = Math.floor((thursday - yearStart) / 86400000);
  var weekNumber = Math.floor(diffDays / 7) + 1;
  return "W" + weekNumber;
}

function buildBlankState() {
  var state = {};
  state.weekCode = getWeekCode();
  state.weekStart = getMondayString();
  state.weekEnd = getSundayString();
  state.todayDate = getTodayString();
  state.selectedDate = state.todayDate;
  state.groups = ["Học tập", "Công việc", "Cá nhân"];
  state.importanceLevels = ["Cao", "Rất cao", "Vừa", "Thấp"];
  state.swapCountByWeek = {};
  state.goals = [];
  state.tasks = [];
  state.focusSessions = [];
  return state;
}

function normalizeState(raw) {
  var state = raw;
  if (!state || typeof state !== "object") {
    state = {};
  }
  if (!Array.isArray(state.goals)) {
    state.goals = [];
  }
  if (!Array.isArray(state.tasks)) {
    state.tasks = [];
  }
  if (!Array.isArray(state.focusSessions)) {
    state.focusSessions = [];
  }
  if (!Array.isArray(state.groups) || state.groups.length === 0) {
    state.groups = ["Học tập", "Công việc", "Cá nhân"];
  }
  if (
    !Array.isArray(state.importanceLevels) ||
    state.importanceLevels.length === 0
  ) {
    state.importanceLevels = ["Cao", "Rất cao", "Vừa", "Thấp"];
  }
  if (!state.weekCode) {
    state.weekCode = getWeekCode();
  }
  if (!state.weekStart) {
    state.weekStart = getMondayString();
  }
  if (!state.weekEnd) {
    state.weekEnd = getSundayString();
  }
  if (!state.todayDate) {
    state.todayDate = getTodayString();
  }
  if (!state.selectedDate) {
    state.selectedDate = state.todayDate;
  }
  if (!state.swapCountByWeek) {
    state.swapCountByWeek = {};
  }
  return state;
}

function persistState(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  return state;
}

window.RVState = {
  key: STORAGE_KEY,
  DAILY_OVERLOAD_THRESHOLD: 240,

  escapeHtml: function (str) {
    var text = str;
    if (text === null || text === undefined) {
      text = "";
    }
    return String(text)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  },

  init: function () {
    if (!localStorage.getItem(window.RVState.key)) {
      persistState(buildBlankState());
    }
  },

  load: function () {
    window.RVState.init();
    try {
      return normalizeState(
        JSON.parse(localStorage.getItem(window.RVState.key)),
      );
    } catch (e) {
      return persistState(buildBlankState());
    }
  },

  save: function (state) {
    return persistState(normalizeState(state));
  },

  saveGoals: function (goals) {
    var state = window.RVState.load();
    state.goals = goals;
    return persistState(state);
  },

  addFocusSession: function (session) {
    var state = window.RVState.load();
    var input = session;
    if (!input) {
      input = {};
    }
    var item = {};
    item.id = "fs-" + Date.now();
    item.taskId = null;
    item.taskName = "Phiên tập trung tự do";
    item.goalId = null;
    item.targetMinutes = 25;
    item.actualMinutes = 0;
    item.date = state.todayDate;
    item.leaveCount = 0;
    item.achieved = false;
    item.completedAt = new Date().toISOString();
    if (input.id) {
      item.id = input.id;
    }
    if (input.taskId) {
      item.taskId = input.taskId;
    }
    if (input.taskName) {
      item.taskName = input.taskName;
    }
    if (input.goalId) {
      item.goalId = input.goalId;
    }
    if (input.targetMinutes) {
      item.targetMinutes = input.targetMinutes;
    }
    if (input.actualMinutes) {
      item.actualMinutes = input.actualMinutes;
    }
    if (input.date) {
      item.date = input.date;
    }
    if (input.leaveCount) {
      item.leaveCount = input.leaveCount;
    }
    if (input.achieved) {
      item.achieved = input.achieved;
    }
    if (input.completedAt) {
      item.completedAt = input.completedAt;
    }
    state.focusSessions.unshift(item);
    persistState(state);
    return item;
  },

  saveActiveFocus: function (activeSession) {
    if (!activeSession) {
      localStorage.removeItem(ACTIVE_FOCUS_KEY);
      return;
    }
    localStorage.setItem(ACTIVE_FOCUS_KEY, JSON.stringify(activeSession));
  },

  loadActiveFocus: function () {
    try {
      return JSON.parse(localStorage.getItem(ACTIVE_FOCUS_KEY));
    } catch (e) {
      return null;
    }
  },

  getGoalById: function (state, id) {
    var goals = state.goals;
    if (!goals) {
      goals = [];
    }
    for (var i = 0; i < goals.length; i++) {
      if (goals[i] && goals[i].id === id) {
        return goals[i];
      }
    }
    return null;
  },

  getGoalColorKey: function (state, id) {
    var goal = window.RVState.getGoalById(state, id);
    if (!goal) {
      return "none";
    }
    if (goal.colorKey) {
      return goal.colorKey;
    }
    return goal.id;
  },

  getGoalBadgeText: function (state, id) {
    var goal = window.RVState.getGoalById(state, id);
    if (!goal) {
      return "Việc lẻ";
    }
    if (goal.code) {
      return goal.code;
    }
    return "MT";
  },

  toggleTaskDone: function (id) {
    var state = window.RVState.load();
    for (var i = 0; i < state.tasks.length; i++) {
      if (state.tasks[i].id === id) {
        state.tasks[i].done = !state.tasks[i].done;
      }
    }
    return persistState(state);
  },

  resetToBlankWeek: function () {
    window.RVState.saveActiveFocus(null);
    return persistState(buildBlankState());
  },
};

var toastTimer = null;
window.RVToast = {
  show: function (message) {
    if (!message) {
      return;
    }
    var el = document.getElementById("rv-toast-el");
    if (!el && document.body) {
      el = document.createElement("div");
      el.id = "rv-toast-el";
      el.className = "rv-toast";
      el.setAttribute("role", "status");
      el.setAttribute("aria-live", "polite");
      document.body.appendChild(el);
    }
    if (!el) {
      return;
    }
    el.textContent = message;
    el.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      el.classList.remove("is-visible");
    }, 2600);
  },
};
