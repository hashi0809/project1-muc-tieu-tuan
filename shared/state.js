(function (global) {
  "use strict";

  var STORAGE_KEY = "ro-viec-state-v1";
  var ACTIVE_FOCUS_KEY = "ro-viec-active-focus-v1";
  var BLANK_MIGRATION_KEY = "ro-viec-blank-v2";

  function pad2(n) {
    return n < 10 ? "0" + n : String(n);
  }

  function formatDateYMD(d) {
    return d.getFullYear() + "-" + pad2(d.getMonth() + 1) + "-" + pad2(d.getDate());
  }

  function getTodayString() {
    return formatDateYMD(new Date());
  }

  function getMondayString(baseDate) {
    var d = baseDate ? new Date(baseDate) : new Date();
    var day = d.getDay();
    if (day === 0) day = 7;
    var monday = new Date(d.getFullYear(), d.getMonth(), d.getDate() - (day - 1));
    return formatDateYMD(monday);
  }

  function getFridayString(baseDate) {
    var mon = new Date(getMondayString(baseDate) + "T00:00:00");
    mon.setDate(mon.getDate() + 6);
    return formatDateYMD(mon);
  }

  function getWeekCode(baseDate) {
    var d = baseDate ? new Date(baseDate) : new Date();
    var thursday = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    var day = thursday.getDay();
    if (day === 0) day = 7;
    thursday.setDate(thursday.getDate() + 4 - day);
    var yearStart = new Date(thursday.getFullYear(), 0, 1);
    var diffDays = Math.floor((thursday - yearStart) / 86400000);
    var wn = Math.floor(diffDays / 7) + 1;
    return "W" + (wn < 10 ? "0" + wn : wn);
  }

  function buildBlankState() {
    var now = new Date();
    var today = formatDateYMD(now);
    return {
      weekCode: getWeekCode(now),
      weekStart: getMondayString(now),
      weekEnd: getFridayString(now),
      todayDate: today,
      selectedDate: today,
      groups: ["Học tập", "Công việc", "Cá nhân"],
      importanceLevels: ["Cao", "Rất cao", "Vừa", "Thấp"],
      swapCountByWeek: {},
      customProjects: [],
      lists: [],
      goals: [],
      tasks: [],
      focusSessions: [],
    };
  }

  function normalizeState(raw) {
    var state = raw && typeof raw === "object" ? raw : {};
    var now = new Date();
    if (!Array.isArray(state.goals)) state.goals = [];
    if (!Array.isArray(state.tasks)) state.tasks = [];
    if (!Array.isArray(state.focusSessions)) state.focusSessions = [];
    if (!Array.isArray(state.customProjects)) state.customProjects = [];
    if (!Array.isArray(state.lists)) state.lists = [];
    if (!Array.isArray(state.groups) || !state.groups.length) {
      state.groups = ["Học tập", "Công việc", "Cá nhân"];
    }
    if (!Array.isArray(state.importanceLevels) || !state.importanceLevels.length) {
      state.importanceLevels = ["Cao", "Rất cao", "Vừa", "Thấp"];
    }
    if (!state.weekCode) state.weekCode = getWeekCode(now);
    if (!state.weekStart) state.weekStart = getMondayString(now);
    if (!state.weekEnd) state.weekEnd = getFridayString(now);
    state.todayDate = formatDateYMD(now);
    if (!state.selectedDate) state.selectedDate = state.todayDate;
    if (!state.swapCountByWeek) state.swapCountByWeek = {};
    return state;
  }

  var API_URL = "http://localhost:3000/state";
  var serverChecked = false;

  function syncStateToServer(state) {
    if (typeof fetch !== "function") return;
    fetch(API_URL, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(state),
      keepalive: true,
    }).catch(function () {});
  }

  function loadStateFromServer() {
    if (typeof fetch !== "function") {
      serverChecked = true;
      return;
    }
    fetch(API_URL)
      .then(function (response) {
        return response.json();
      })
      .then(function (data) {
        serverChecked = true;
        if (!data || !Array.isArray(data.goals) || !Array.isArray(data.tasks)) return;
        var local = normalizeState(
          JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}")
        );
        var localEmpty = !local.goals.length && !local.tasks.length;
        var serverHas = data.goals.length || data.tasks.length;
        var localTime = Number(local.updatedAt) || 0;
        var serverTime = Number(data.updatedAt) || 0;
        if (serverTime > localTime || (localEmpty && serverHas && localTime === 0)) {
          localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(normalizeState(data))
          );
          if (typeof document !== "undefined") {
            window.dispatchEvent(new CustomEvent("rv:data-changed"));
          }
        } else if (!localEmpty) {
          syncStateToServer(local);
        }
      })
      .catch(function () {
        serverChecked = true;
      });
  }

  function persist(state, localOnly) {
    if (!localOnly) {
      state.updatedAt = Date.now();
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    if (!localOnly) {
      syncStateToServer(state);
    }
    return state;
  }

  function isLegacySampleState(state) {
    if (!state || typeof state !== "object") return false;
    var hasSampleTasks = Array.isArray(state.tasks) && state.tasks.some(function (t) {
      return t && String(t.id || "").indexOf("task-w49-") === 0;
    });
    var hasSampleSessions = Array.isArray(state.focusSessions) && state.focusSessions.some(function (fs) {
      return fs && String(fs.id || "").indexOf("fs-w49-") === 0;
    });
    return hasSampleTasks || hasSampleSessions;
  }

  global.RVState = {
    key: STORAGE_KEY,
    DAILY_OVERLOAD_THRESHOLD: 240,

    escapeHtml: function (str) {
      return String(str == null ? "" : str)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
    },

    formatDateYMD: formatDateYMD,
    getMondayString: getMondayString,
    getWeekCode: getWeekCode,

    init: function () {
      var rawText = localStorage.getItem(STORAGE_KEY);
      if (!localStorage.getItem(BLANK_MIGRATION_KEY)) {
        localStorage.setItem(BLANK_MIGRATION_KEY, "1");
        if (rawText) {
          try {
            var parsed = JSON.parse(rawText);
            if (isLegacySampleState(parsed)) {
              localStorage.removeItem(ACTIVE_FOCUS_KEY);
              persist(buildBlankState(), true);
              return;
            }
          } catch (e) {
            localStorage.removeItem(ACTIVE_FOCUS_KEY);
            persist(buildBlankState(), true);
            return;
          }
        }
      }
      if (!rawText) {
        persist(buildBlankState(), true);
      }
    },

    load: function () {
      global.RVState.init();
      try {
        return normalizeState(JSON.parse(localStorage.getItem(STORAGE_KEY)));
      } catch (e) {
        return persist(buildBlankState(), true);
      }
    },

    save: function (state) {
      return persist(normalizeState(state));
    },

    saveGoals: function (goals) {
      var state = global.RVState.load();
      state.goals = goals;
      return persist(state);
    },

    addFocusSession: function (session) {
      var state = global.RVState.load();
      var item = Object.assign(
        {
          id: "fs-" + Date.now(),
          taskId: null,
          taskName: "Phiên tập trung tự do",
          goalId: null,
          targetMinutes: 25,
          actualMinutes: 0,
          date: state.todayDate,
          leaveCount: 0,
          achieved: false,
          completedAt: new Date().toISOString(),
        },
        session
      );
      state.focusSessions.unshift(item);
      persist(state);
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
      return (
        (state.goals || []).find(function (g) {
          return g && g.id === id;
        }) || null
      );
    },

    getGoalColorKey: function (state, id) {
      var g = global.RVState.getGoalById(state, id);
      return g ? g.colorKey || g.id : "none";
    },

    getGoalBadgeText: function (state, id) {
      var g = global.RVState.getGoalById(state, id);
      return g ? g.code || "MT" : "Việc lẻ";
    },

    toggleTaskDone: function (id) {
      var state = global.RVState.load();
      state.tasks.forEach(function (t) {
        if (t.id === id) t.done = !t.done;
      });
      return persist(state);
    },

    resetToBlankWeek: function () {
      var blank = buildBlankState();
      global.RVState.saveActiveFocus(null);
      try { localStorage.removeItem("ro-viec-draft-task-v1"); } catch (e) {}
      return persist(blank);
    },

    resetToSampleW49: function () {
      return this.resetToBlankWeek();
    },
  };

  var toastTimer = null;
  global.RVToast = {
    show: function (message) {
      if (!message) return;
      var el = document.getElementById("rv-toast-el");
      if (!el && document.body) {
        el = document.createElement("div");
        el.id = "rv-toast-el";
        el.className = "rv-toast";
        el.setAttribute("role", "status");
        el.setAttribute("aria-live", "polite");
        document.body.appendChild(el);
      }
      if (!el) return;
      el.textContent = message;
      el.classList.add("is-visible");
      clearTimeout(toastTimer);
      toastTimer = setTimeout(function () {
        el.classList.remove("is-visible");
      }, 2600);
    },
  };
  loadStateFromServer();
})(window);
