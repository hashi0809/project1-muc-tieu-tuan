(function () {
  "use strict";

  var S = window.RVState;
  var timerInterval = null;
  var activeSession = null;

  function escapeHtml(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatClock(totalSeconds) {
    var secs = Math.max(0, Math.floor(totalSeconds));
    var mins = Math.floor(secs / 60);
    var rem = secs % 60;
    return (
      String(mins).padStart(2, "0") + ":" + String(rem).padStart(2, "0")
    );
  }

  function getElapsedSeconds(session) {
    if (!session || !session.startedAt) return 0;
    return Math.max(0, Math.floor((Date.now() - session.startedAt) / 1000));
  }

  function showDurationError(msg) {
    var errEl = document.getElementById("ft-duration-error");
    if (!msg) {
      errEl.hidden = true;
      errEl.textContent = "";
      return;
    }
    errEl.textContent = msg;
    errEl.hidden = false;
  }

  function renderTimerView() {
    var card = document.getElementById("ft-timer-card");
    var idleView = document.getElementById("ft-idle-view");
    var runningView = document.getElementById("ft-running-view");

    if (!activeSession) {
      card.classList.remove("is-running");
      idleView.hidden = false;
      runningView.hidden = true;
      return;
    }

    card.classList.add("is-running");
    idleView.hidden = true;
    runningView.hidden = false;
    updateClockDisplay();
  }

  function updateClockDisplay() {
    if (!activeSession) return;
    var elapsedSec = getElapsedSeconds(activeSession);
    var targetSec = activeSession.targetMinutes * 60;
    var clampedSec = Math.min(elapsedSec, targetSec);
    var elapsedMin = Math.floor(clampedSec / 60);

    document.getElementById("ft-clock").textContent = formatClock(clampedSec);
    document.getElementById("ft-running-progress").textContent =
      "Đã tập trung " +
      elapsedMin +
      "/" +
      activeSession.targetMinutes +
      " phút";

    if (elapsedSec >= targetSec) {
      finishSession(true);
    }
  }

  function startSession(minutes) {
    activeSession = {
      targetMinutes: minutes,
      startedAt: Date.now(),
      leaveCount: 0,
    };
    S.saveActiveFocus(activeSession);
    showDurationError(null);
    renderTimerView();

    clearInterval(timerInterval);
    timerInterval = setInterval(updateClockDisplay, 500);
  }

  function finishSession(reachedTarget) {
    if (!activeSession) return;
    clearInterval(timerInterval);
    timerInterval = null;

    var elapsedSec = getElapsedSeconds(activeSession);
    var targetMin = activeSession.targetMinutes;
    var actualMin = reachedTarget
      ? targetMin
      : Math.floor(elapsedSec / 60);
    var achieved = reachedTarget || elapsedSec >= targetMin * 60;

    var state = S.load();
    S.addFocusSession({
      taskId: null,
      taskName: "Phiên tập trung tự do",
      goalId: null,
      targetMinutes: targetMin,
      actualMinutes: actualMin,
      actualSeconds: elapsedSec,
      date: state.todayDate,
      leaveCount: activeSession.leaveCount || 0,
      achieved: achieved,
    });

    activeSession = null;
    S.saveActiveFocus(null);
    renderTimerView();
    renderSessions();

    if (window.RVToast) {
      window.RVToast.show(
        achieved
          ? "Hoàn thành phiên tập trung " + targetMin + " phút!"
          : "Đã kết thúc phiên tập trung."
      );
    }
  }

  function renderTodayTasks() {
    var state = S.load();
    var todayTasks = state.tasks.filter(function (t) {
      return t.date === state.todayDate;
    });
    var listEl = document.getElementById("ft-today-list");

    if (todayTasks.length === 0) {
      listEl.innerHTML =
        '<div class="rv-empty-box">Chưa có việc nào cho hôm nay. Bấm "+ Thêm việc" để tạo việc mới.</div>';
      return;
    }

    listEl.innerHTML = todayTasks
      .map(function (t) {
        var colorKey = S.getGoalColorKey(state, t.goalId);
        var badgeText = S.getGoalBadgeText(state, t.goalId);
        var statusText = t.done ? "Đã xong" : "Chưa xong";
        return (
          '<div class="ft-task-row' +
          (t.done ? " is-done" : "") +
          '" data-task-id="' +
          escapeHtml(t.id) +
          '">' +
          '<div class="ft-task-left">' +
          '<button type="button" class="rv-check-circle' +
          (t.done ? " is-checked" : "") +
          '" data-toggle-task="' +
          escapeHtml(t.id) +
          '" aria-label="' +
          escapeHtml(
            t.done
              ? "Đánh dấu chưa xong: " + t.name
              : "Đánh dấu đã xong: " + t.name
          ) +
          '" aria-pressed="' +
          (t.done ? "true" : "false") +
          '">' +
          (t.done ? "✓" : "") +
          "</button>" +
          '<div class="ft-task-info">' +
          '<div class="ft-task-name">' +
          escapeHtml(t.name) +
          "</div>" +
          '<div class="ft-task-meta">' +
          '<span class="rv-goal-chip is-' +
          escapeHtml(colorKey) +
          '">' +
          escapeHtml(badgeText) +
          "</span>" +
          '<span class="ft-task-mins">' +
          escapeHtml(t.minutes + " phút") +
          "</span>" +
          "</div>" +
          "</div>" +
          "</div>" +
          '<span class="ft-task-status">' +
          escapeHtml(statusText) +
          "</span>" +
          "</div>"
        );
      })
      .join("");

    listEl.querySelectorAll("[data-toggle-task]").forEach(function (btn) {
      btn.addEventListener("click", function (e) {
        e.stopPropagation();
        S.toggleTaskDone(btn.dataset.toggleTask);
        renderTodayTasks();
      });
    });

    listEl.querySelectorAll("[data-task-id]").forEach(function (row) {
      row.addEventListener("click", function () {
        if (window.RVModals && window.RVModals.openTaskDetailModal) {
          window.RVModals.openTaskDetailModal(row.dataset.taskId);
        }
      });
    });
  }

  function formatSessionDuration(session) {
    if (session.actualMinutes > 0) {
      return "Đã tập trung " + session.actualMinutes + " phút";
    }
    var secs = Number(session.actualSeconds) || 0;
    if (secs > 0) {
      return "Đã tập trung " + secs + " giây";
    }
    return "Đã tập trung 0 phút";
  }

  function renderSessions() {
    var state = S.load();
    var sessions = (state.focusSessions || []).filter(function (fs) {
      return !fs.date || fs.date === state.todayDate;
    });
    var listEl = document.getElementById("ft-sessions-list");

    if (sessions.length === 0) {
      listEl.innerHTML =
        '<div class="rv-empty-box">Chưa có phiên tập trung nào hôm nay.</div>';
      return;
    }

    listEl.innerHTML = sessions
      .map(function (fs) {
        var goal = S.getGoalById(state, fs.goalId);
        var chipHtml = goal
          ? '<span class="rv-goal-chip is-' +
            escapeHtml(goal.colorKey || goal.id) +
            '">' +
            escapeHtml(goal.code) +
            "</span>"
          : '<span class="rv-goal-chip is-none">Tự do</span>';
        return (
          '<article class="ft-session-card">' +
          '<h3 class="ft-session-name">' +
          escapeHtml(fs.taskName || "Phiên tập trung tự do") +
          "</h3>" +
          '<p class="ft-session-meta">' +
          escapeHtml(formatSessionDuration(fs)) +
          "</p>" +
          '<div class="ft-session-tags">' +
          chipHtml +
          "</div>" +
          "</article>"
        );
      })
      .join("");
  }

  document.addEventListener("DOMContentLoaded", function () {
    S.init();
    if (window.RVSidebar) {
      window.RVSidebar.render("focus-time");
    }

    // Restore running session if user refreshed mid-focus
    var savedActive = S.loadActiveFocus();
    if (savedActive && savedActive.startedAt && savedActive.targetMinutes) {
      activeSession = savedActive;
      var elapsed = getElapsedSeconds(activeSession);
      if (elapsed >= activeSession.targetMinutes * 60) {
        finishSession(true);
      } else {
        renderTimerView();
        timerInterval = setInterval(updateClockDisplay, 500);
      }
    } else {
      renderTimerView();
    }

    renderTodayTasks();
    renderSessions();

    // Start Focus Session
    document
      .getElementById("ft-timer-form")
      .addEventListener("submit", function (e) {
        e.preventDefault();
        var input = document.getElementById("ft-duration-input");
        var mins = parseInt(input.value, 10);
        if (!Number.isFinite(mins) || mins < 1 || mins > 240) {
          showDurationError("Vui lòng nhập số phút từ 1 đến 240.");
          input.focus();
          return;
        }
        startSession(mins);
      });

    document
      .getElementById("ft-duration-input")
      .addEventListener("input", function () {
        showDurationError(null);
      });

    // End Focus Session
    document
      .getElementById("ft-stop-btn")
      .addEventListener("click", function () {
        finishSession(false);
      });

    // Track tab leaves during active focus session
    document.addEventListener("visibilitychange", function () {
      if (document.hidden && activeSession) {
        activeSession.leaveCount = (activeSession.leaveCount || 0) + 1;
        S.saveActiveFocus(activeSession);
      }
    });

    // Floating "+ Thêm việc" button
    document
      .getElementById("ft-btn-add")
      .addEventListener("click", function () {
        var state = S.load();
        if (window.RVModals && window.RVModals.openTaskModal) {
          window.RVModals.openTaskModal({ date: state.todayDate });
        }
      });

    // Re-render when modal modifies tasks
    window.addEventListener("rv:data-changed", function () {
      renderTodayTasks();
      renderSessions();
    });
  });
})();
