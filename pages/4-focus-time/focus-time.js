(function () {
  "use strict";

  var S = window.RVState;
  var timerInterval = null;
  var activeSession = null;

  // Tiện ích định dạng đồng hồ MM:SS từ tổng số giây
  function formatClock(totalSeconds) {
    var secs = Math.max(0, Math.floor(totalSeconds));
    var mins = Math.floor(secs / 60);
    var rem = secs % 60;
    return `${String(mins).padStart(2, "0")}:${String(rem).padStart(2, "0")}`;
  }

  // Bước 2 — Run and End Focus Session: tính thời gian đã chạy dựa trên mốc startedAt (không lệch khi chuyển tab)
  function getElapsedSeconds(session) {
    if (!session || !session.startedAt) return 0;
    return Math.max(0, Math.floor((Date.now() - session.startedAt) / 1000));
  }

  // Bước 1 — Start Focus Session: hiển thị/ẩn lỗi nhập số phút tùy chỉnh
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

  // Bước 1 & 2 — Start / Run Focus Session: chuyển giao diện giữa trạng thái chờ và đang chạy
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

  // Bước 2 — Run and End Focus Session: cập nhật đồng hồ theo thời gian thực + tự kết thúc khi đủ mục tiêu
  function updateClockDisplay() {
    if (!activeSession) return;
    var elapsedSec = getElapsedSeconds(activeSession);
    var targetSec = activeSession.targetMinutes * 60;
    var clampedSec = Math.min(elapsedSec, targetSec);
    var elapsedMin = Math.floor(clampedSec / 60);

    document.getElementById("ft-clock").textContent = formatClock(clampedSec);
    document.getElementById("ft-running-progress").textContent =
      `Đã tập trung ${elapsedMin}/${activeSession.targetMinutes} phút`;

    if (elapsedSec >= targetSec) {
      finishSession(true);
    }
  }

  // Bước 1 — Start Focus Session: khởi tạo phiên mới, lưu trạng thái đang chạy vào localStorage và bật bộ đếm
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

  // Bước 3 — Run and End Focus Session: dừng đồng hồ, đánh giá đạt/chưa đạt và lưu FocusSession vào localStorage
  function finishSession(reachedTarget) {
    if (!activeSession) return;
    clearInterval(timerInterval);
    timerInterval = null;

    var elapsedSec = getElapsedSeconds(activeSession);
    var targetMin = activeSession.targetMinutes;
    var actualMin = reachedTarget ? targetMin : Math.floor(elapsedSec / 60);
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
          ? `Hoàn thành phiên tập trung ${targetMin} phút!`
          : "Đã kết thúc phiên tập trung."
      );
    }
  }

  // Bước 0 — Start Focus Session: hiển thị danh sách Việc hôm nay để tham chiếu / đánh dấu hoàn thành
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
        var toggleLabel = t.done
          ? `Đánh dấu chưa xong: ${t.name}`
          : `Đánh dấu đã xong: ${t.name}`;

        return `
          <div class="ft-task-row${t.done ? " is-done" : ""}" data-task-id="${S.escapeHtml(t.id)}">
            <div class="ft-task-left">
              <button
                type="button"
                class="rv-check-circle${t.done ? " is-checked" : ""}"
                data-toggle-task="${S.escapeHtml(t.id)}"
                aria-label="${S.escapeHtml(toggleLabel)}"
                aria-pressed="${t.done ? "true" : "false"}"
              >${t.done ? "✓" : ""}</button>
              <div class="ft-task-info">
                <div class="ft-task-name">${S.escapeHtml(t.name)}</div>
                <div class="ft-task-meta">
                  <span class="rv-goal-chip is-${S.escapeHtml(colorKey)}">${S.escapeHtml(badgeText)}</span>
                  <span class="ft-task-mins">${S.escapeHtml(`${t.minutes} phút`)}</span>
                </div>
              </div>
            </div>
            <span class="ft-task-status">${S.escapeHtml(statusText)}</span>
          </div>
        `;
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

  // Tiện ích hiển thị thời lượng đã tập trung của một phiên
  function formatSessionDuration(session) {
    if (session.actualMinutes > 0) {
      return `Đã tập trung ${session.actualMinutes} phút`;
    }
    var secs = Number(session.actualSeconds) || 0;
    if (secs > 0) {
      return `Đã tập trung ${secs} giây`;
    }
    return "Đã tập trung 0 phút";
  }

  // Bước 4 — Run and End Focus Session: hiển thị lịch sử Phiên đã làm trong ngày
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
        var chip = goal
          ? `<span class="rv-goal-chip is-${S.escapeHtml(goal.colorKey || goal.id)}">${S.escapeHtml(goal.code)}</span>`
          : '<span class="rv-goal-chip is-none">Tự do</span>';

        return `
          <article class="ft-session-card">
            <h3 class="ft-session-name">${S.escapeHtml(fs.taskName || "Phiên tập trung tự do")}</h3>
            <p class="ft-session-meta">${S.escapeHtml(formatSessionDuration(fs))}</p>
            <div class="ft-session-tags">${chip}</div>
          </article>
        `;
      })
      .join("");
  }

  function renderGoalSubtitle() {
    var el = document.getElementById("ft-goal-subtitle");
    if (!el) return;
    var state = S.load();
    var names = (state.goals || [])
      .filter(function (g) { return g && g.name && g.name.trim(); })
      .map(function (g) { return g.code + " — " + g.name; });
    el.textContent = names.length ? "Mục tiêu tuần: " + names.join(" · ") : "Chưa chốt mục tiêu tuần này.";
  }

  // Khởi tạo trang Focus time: khôi phục phiên đang chạy (nếu có) và gắn các sự kiện người dùng
  document.addEventListener("DOMContentLoaded", function () {
    S.init();
    if (window.RVSidebar) {
      window.RVSidebar.render("focus-time");
    }

    // Bước 2 — Run and End Focus Session: khôi phục phiên nếu người dùng tải lại trang giữa chừng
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

    renderGoalSubtitle();
    renderTodayTasks();
    renderSessions();

    // Bước 1 — Start Focus Session: kiểm tra thời lượng hợp lệ (1–240 phút) và bắt đầu phiên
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

    // Bước 3 — Run and End Focus Session: người dùng bấm Kết thúc phiên
    document
      .getElementById("ft-stop-btn")
      .addEventListener("click", function () {
        finishSession(false);
      });

    // Bước 2 — Run and End Focus Session: theo dõi số lần rời tab trong lúc đang tập trung
    document.addEventListener("visibilitychange", function () {
      if (document.hidden && activeSession) {
        activeSession.leaveCount = (activeSession.leaveCount || 0) + 1;
        S.saveActiveFocus(activeSession);
      }
    });

    // Nút nổi "+ Thêm việc" mở modal tạo việc cho ngày hôm nay
    document
      .getElementById("ft-btn-add")
      .addEventListener("click", function () {
        var state = S.load();
        if (window.RVModals && window.RVModals.openTaskModal) {
          window.RVModals.openTaskModal({ date: state.todayDate });
        }
      });

    // Đồng bộ lại danh sách khi modal thêm/sửa/xóa việc
    window.addEventListener("rv:data-changed", function () {
      renderGoalSubtitle();
      renderTodayTasks();
      renderSessions();
    });
  });
})();
