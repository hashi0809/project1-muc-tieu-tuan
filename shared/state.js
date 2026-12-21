(function (global) {
  "use strict";

  var STORAGE_KEY = "ro-viec-state-v1";
  var ACTIVE_FOCUS_KEY = "ro-viec-active-focus-v1";

  function buildSampleW49State() {
    return {
      weekCode: "W49",
      weekStart: "2026-11-30",
      weekEnd: "2026-12-04",
      todayDate: "2026-12-03",
      selectedDate: "2026-12-03",
      groups: ["Học tập", "Công việc", "Cá nhân"],
      importanceLevels: ["Cao", "Rất cao", "Vừa", "Thấp"],
      swapCountByWeek: {},
      goals: [
        {
          id: "mt1",
          code: "MT1",
          name: "Hoàn thành đề cương Xác suất",
          budgetMinutes: 450,
          colorKey: "mt1",
        },
        {
          id: "mt2",
          code: "MT2",
          name: "Gửi bản nháp portfolio",
          budgetMinutes: 300,
          colorKey: "mt2",
        },
        {
          id: "mt3",
          code: "MT3",
          name: "Duy trì luyện IELTS",
          budgetMinutes: 250,
          colorKey: "mt3",
        },
      ],
      tasks: [
        /* T2 - 30/11 (4 việc, 210 phút) */
        {
          id: "task-w49-1",
          name: "Đọc tài liệu Xác suất",
          group: "Học tập",
          goalId: "mt1",
          important: true,
          urgent: false,
          importanceLabel: "Cao",
          minutes: 40,
          date: "2026-11-30",
          time: "08:30",
          done: true,
          notes: "Đọc chương 1 và 2 giáo trình",
        },
        {
          id: "task-w49-2",
          name: "Làm bài tập Xác suất",
          group: "Học tập",
          goalId: "mt1",
          important: true,
          urgent: true,
          importanceLabel: "Cao",
          minutes: 35,
          date: "2026-11-30",
          time: "10:00",
          done: true,
          notes: "",
        },
        {
          id: "task-w49-3",
          name: "Dọn hộp thư",
          group: "Cá nhân",
          goalId: null,
          important: false,
          urgent: false,
          importanceLabel: "Thấp",
          minutes: 45,
          date: "2026-11-30",
          time: "14:00",
          done: true,
          notes: "",
        },
        {
          id: "task-w49-4",
          name: "Luyện IELTS Reading đề 1",
          group: "Học tập",
          goalId: "mt3",
          important: true,
          urgent: false,
          importanceLabel: "Cao",
          minutes: 90,
          date: "2026-11-30",
          time: "19:30",
          done: true,
          notes: "",
        },

        /* T3 - 01/12 (4 việc, 245 phút - Quá tải) */
        {
          id: "task-w49-5",
          name: "Viết đề cương chương 2",
          group: "Học tập",
          goalId: "mt1",
          important: true,
          urgent: true,
          importanceLabel: "Rất cao",
          minutes: 25,
          date: "2026-12-01",
          time: "08:30",
          done: true,
          notes: "",
        },
        {
          id: "task-w49-6",
          name: "Luyện IELTS Listening đề 2",
          group: "Học tập",
          goalId: "mt3",
          important: true,
          urgent: false,
          importanceLabel: "Cao",
          minutes: 46,
          date: "2026-12-01",
          time: "10:00",
          done: true,
          notes: "",
        },
        {
          id: "task-w49-7",
          name: "Trả lời tin nhắn CLB",
          group: "Cá nhân",
          goalId: null,
          important: false,
          urgent: true,
          importanceLabel: "Thấp",
          minutes: 74,
          date: "2026-12-01",
          time: "14:30",
          done: true,
          notes: "",
        },
        {
          id: "task-w49-8",
          name: "Thiết kế layout portfolio",
          group: "Công việc",
          goalId: "mt2",
          important: true,
          urgent: true,
          importanceLabel: "Cao",
          minutes: 100,
          date: "2026-12-01",
          time: "19:00",
          done: true,
          notes: "",
        },

        /* T4 - 02/12 (5 việc, 180 phút) */
        {
          id: "task-w49-9",
          name: "Chỉnh CV gửi kèm portfolio",
          group: "Công việc",
          goalId: null,
          important: false,
          urgent: false,
          importanceLabel: "Vừa",
          minutes: 38,
          date: "2026-12-02",
          time: "09:00",
          done: true,
          notes: "",
        },
        {
          id: "task-w49-10",
          name: "Soạn slide portfolio",
          group: "Công việc",
          goalId: "mt2",
          important: true,
          urgent: true,
          importanceLabel: "Cao",
          minutes: 52,
          date: "2026-12-02",
          time: "10:30",
          done: true,
          notes: "",
        },
        {
          id: "task-w49-11",
          name: "Lên lịch ôn tuần sau",
          group: "Cá nhân",
          goalId: null,
          important: false,
          urgent: false,
          importanceLabel: "Thấp",
          minutes: 30,
          date: "2026-12-02",
          time: "14:00",
          done: true,
          notes: "",
        },
        {
          id: "task-w49-12",
          name: "Mua văn phòng phẩm",
          group: "Cá nhân",
          goalId: null,
          important: false,
          urgent: false,
          importanceLabel: "Thấp",
          minutes: 35,
          date: "2026-12-02",
          time: "16:30",
          done: false,
          notes: "",
        },
        {
          id: "task-w49-13",
          name: "Sắp xếp thư mục bài giảng",
          group: "Cá nhân",
          goalId: null,
          important: false,
          urgent: false,
          importanceLabel: "Thấp",
          minutes: 25,
          date: "2026-12-02",
          time: "20:00",
          done: false,
          notes: "",
        },

        /* T5 - 03/12 (4 việc, 257 phút - Quá tải - Hôm nay) */
        {
          id: "task-w49-14",
          name: "Làm đề thử Xác suất số 1",
          group: "Học tập",
          goalId: "mt1",
          important: true,
          urgent: true,
          importanceLabel: "Cao",
          minutes: 145,
          estimateMinutes: 120,
          date: "2026-12-03",
          time: "08:00",
          done: true,
          notes: "Làm trọn đề và chấm lại đáp án",
        },
        {
          id: "task-w49-15",
          name: "Hoàn thiện đề cương",
          group: "Học tập",
          goalId: "mt1",
          important: true,
          urgent: true,
          importanceLabel: "Rất cao",
          minutes: 65,
          date: "2026-12-03",
          time: "13:30",
          done: false,
          notes: "Rà soát mục lục và tài liệu tham khảo",
        },
        {
          id: "task-w49-16",
          name: "Gửi nháp portfolio cho bạn góp ý",
          group: "Công việc",
          goalId: "mt2",
          important: true,
          urgent: false,
          importanceLabel: "Cao",
          minutes: 30,
          date: "2026-12-03",
          time: "15:30",
          done: true,
          notes: "",
        },
        {
          id: "task-w49-17",
          name: "Ôn từ vựng IELTS",
          group: "Học tập",
          goalId: "mt3",
          important: true,
          urgent: false,
          importanceLabel: "Vừa",
          minutes: 17,
          date: "2026-12-03",
          time: "20:30",
          done: false,
          notes: "Chủ đề Education & Technology",
        },
      ],
      focusSessions: [
        {
          id: "fs-w49-1",
          taskId: "task-w49-14",
          taskName: "Làm đề thử Xác suất số 1",
          goalId: "mt1",
          targetMinutes: 45,
          actualMinutes: 45,
          date: "2026-12-03",
          leaveCount: 0,
          achieved: true,
          completedAt: "2026-12-03T10:30:00",
        },
      ],
    };
  }

  function normalizeState(raw) {
    var state = raw && typeof raw === "object" ? raw : {};
    if (!Array.isArray(state.goals)) state.goals = [];
    if (!Array.isArray(state.tasks)) state.tasks = [];
    if (!Array.isArray(state.focusSessions)) state.focusSessions = [];
    if (!Array.isArray(state.groups) || !state.groups.length) {
      state.groups = ["Học tập", "Công việc", "Cá nhân"];
    }
    if (!Array.isArray(state.importanceLevels) || !state.importanceLevels.length) {
      state.importanceLevels = ["Cao", "Rất cao", "Vừa", "Thấp"];
    }
    if (!state.weekCode) state.weekCode = "W49";
    if (!state.weekStart) state.weekStart = "2026-11-30";
    if (!state.weekEnd) state.weekEnd = "2026-12-04";
    if (!state.todayDate) state.todayDate = "2026-12-03";
    if (!state.selectedDate) state.selectedDate = state.todayDate;
    if (!state.swapCountByWeek) state.swapCountByWeek = {};
    return state;
  }

  function persist(state) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return state;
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

    init: function () {
      if (!localStorage.getItem(this.key)) {
        persist(buildSampleW49State());
      }
    },

    load: function () {
      this.init();
      try {
        return normalizeState(JSON.parse(localStorage.getItem(this.key)));
      } catch (e) {
        return persist(buildSampleW49State());
      }
    },

    save: function (state) {
      return persist(normalizeState(state));
    },

    saveGoals: function (goals) {
      var state = this.load();
      state.goals = goals;
      return persist(state);
    },

    addFocusSession: function (session) {
      var state = this.load();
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
      var g = this.getGoalById(state, id);
      return g ? g.colorKey || g.id : "none";
    },

    getGoalBadgeText: function (state, id) {
      var g = this.getGoalById(state, id);
      return g ? g.code || "MT" : "Việc lẻ";
    },

    toggleTaskDone: function (id) {
      var state = this.load();
      state.tasks.forEach(function (t) {
        if (t.id === id) t.done = !t.done;
      });
      return persist(state);
    },

    resetToBlankWeek: function () {
      var blank = normalizeState({
        goals: [],
        tasks: [],
        focusSessions: [],
      });
      this.saveActiveFocus(null);
      return persist(blank);
    },

    resetToSampleW49: function () {
      this.saveActiveFocus(null);
      return persist(buildSampleW49State());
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
})(window);
