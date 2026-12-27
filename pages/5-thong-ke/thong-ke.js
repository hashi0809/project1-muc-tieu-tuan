(function () {
  "use strict";

  var S = window.RVState;
  var OVERLOAD_LIMIT = 240;
  var DAY_SHORT = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];
  var currentModalFilter = null;

  // Tiện ích định dạng ngày DD/MM
  function formatShortDate(ds) {
    var parts = String(ds || "").split("-");
    return parts.length === 3 ? `${parts[2]}/${parts[1]}` : ds;
  }

  // Tiện ích định dạng ngày DD/MM/YYYY
  function formatFullDate(ds) {
    var parts = String(ds || "").split("-");
    return parts.length === 3 ? `${parts[2]}/${parts[1]}/${parts[0]}` : ds;
  }

  // Tiện ích đổi ngày YYYY-MM-DD sang nhãn thứ ngắn (T2..CN)
  function getDayShortLabel(ds) {
    var d = new Date(`${ds}T00:00:00`);
    return isNaN(d.getTime()) ? ds : DAY_SHORT[d.getDay()];
  }

  // Bước 1 — View Weekly Statistics: tổng hợp KPI, ngày quá tải, tiến độ mục tiêu và kiểm toán bận ảo
  function computeWeeklyStats(state) {
    var tasks = (state.tasks || []).filter(function (t) {
      return !state.weekStart || !state.weekEnd || (t.date >= state.weekStart && t.date <= state.weekEnd);
    });
    var goals = (state.goals || []).filter(function (g) {
      return g && g.name && g.name.trim().length > 0;
    });

    var importantTasks = tasks.filter(function (t) {
      return !!t.important;
    });
    var nonImportantTasks = tasks.filter(function (t) {
      return !t.important;
    });

    var impDone = importantTasks.filter(function (t) {
      return !!t.done;
    }).length;
    var nonImpDone = nonImportantTasks.filter(function (t) {
      return !!t.done;
    }).length;
    var totalDone = tasks.filter(function (t) {
      return !!t.done;
    }).length;

    var totalMinutes = tasks.reduce(function (sum, t) {
      return sum + (Number(t.minutes) || 0);
    }, 0);
    var importantMinutes = importantTasks.reduce(function (sum, t) {
      return sum + (Number(t.minutes) || 0);
    }, 0);
    var importantPct =
      totalMinutes > 0
        ? ((importantMinutes / totalMinutes) * 100).toFixed(1)
        : "0.0";

    // Ngày quá tải (> 240 phút/ngày)
    var minutesByDate = {};
    tasks.forEach(function (t) {
      if (!t.date) return;
      minutesByDate[t.date] =
        (minutesByDate[t.date] || 0) + (Number(t.minutes) || 0);
    });
    var overloadedDays = Object.keys(minutesByDate)
      .sort()
      .filter(function (ds) {
        return minutesByDate[ds] > OVERLOAD_LIMIT;
      })
      .map(function (ds) {
        return {
          date: ds,
          label: getDayShortLabel(ds),
          minutes: minutesByDate[ds],
        };
      });

    // Tiến độ từng mục tiêu tuần
    var goalStats = goals.map(function (g) {
      var used = tasks
        .filter(function (t) {
          return t.goalId === g.id;
        })
        .reduce(function (sum, t) {
          return sum + (Number(t.minutes) || 0);
        }, 0);
      var budget = Math.max(1, Number(g.budgetMinutes) || 250);
      var pct = Math.round((used / budget) * 100);
      return {
        goal: g,
        used: used,
        budget: budget,
        pct: pct,
      };
    });

    // Kiểm toán bận ảo: việc lẻ >= 50% tổng thời gian và tổng tiến độ mục tiêu < 33%
    var oddMinutes = tasks
      .filter(function (t) {
        return !t.goalId;
      })
      .reduce(function (sum, t) {
        return sum + (Number(t.minutes) || 0);
      }, 0);
    var oddPct =
      totalMinutes > 0 ? Math.round((oddMinutes / totalMinutes) * 100) : 0;

    var totalGoalBudget = goalStats.reduce(function (sum, gs) {
      return sum + gs.budget;
    }, 0);
    var totalGoalUsed = goalStats.reduce(function (sum, gs) {
      return sum + gs.used;
    }, 0);
    var overallGoalPct =
      totalGoalBudget > 0
        ? Math.round((totalGoalUsed / totalGoalBudget) * 100)
        : 0;
    var isFakeBusy = oddPct >= 50 && overallGoalPct < 33;

    return {
      tasks: tasks,
      importantTasks: importantTasks,
      nonImportantTasks: nonImportantTasks,
      impDone: impDone,
      nonImpDone: nonImpDone,
      totalDone: totalDone,
      totalMinutes: totalMinutes,
      importantMinutes: importantMinutes,
      importantPct: importantPct,
      overloadedDays: overloadedDays,
      goalStats: goalStats,
      oddMinutes: oddMinutes,
      oddPct: oddPct,
      overallGoalPct: overallGoalPct,
      isFakeBusy: isFakeBusy,
    };
  }

  // Bước 2 — View Weekly Statistics: vẽ 4 thẻ KPI, cảnh báo ngày quá tải, thanh tiến độ mục tiêu và banner kiểm toán
  function renderStats() {
    var state = S.load();
    var stats = computeWeeklyStats(state);

    // Tiêu đề phụ tuần hiện tại
    var subtitleEl = document.getElementById("tk-week-subtitle");
    subtitleEl.textContent = `${state.weekCode || ""} · ${formatShortDate(state.weekStart)} – ${formatFullDate(state.weekEnd)}`;

    // 4 thẻ KPI
    document.getElementById("tk-important-val").textContent =
      `${stats.impDone}/${stats.importantTasks.length}`;
    document.getElementById("tk-non-important-val").textContent =
      `${stats.nonImpDone}/${stats.nonImportantTasks.length}`;
    document.getElementById("tk-total-val").textContent =
      `${stats.totalDone}/${stats.tasks.length}`;
    document.getElementById("tk-ratio-val").textContent =
      `${stats.importantPct}%`;
    document.getElementById("tk-ratio-label").textContent =
      "Thời gian cho việc quan trọng";
    document.getElementById("tk-ratio-sub").textContent =
      `${stats.importantMinutes}/${stats.totalMinutes} phút`;

    // Danh sách ngày quá tải
    var overloadEl = document.getElementById("tk-overload-line");
    if (stats.overloadedDays.length === 0) {
      overloadEl.innerHTML =
        `<span class="tk-overload-ok">Không có ngày quá tải</span> — tất cả các ngày đều trong ngưỡng ${OVERLOAD_LIMIT} phút/ngày`;
    } else {
      var daysJoined = stats.overloadedDays
        .map(function (d) {
          return S.escapeHtml(`${d.label} (${d.minutes} phút)`);
        })
        .join(" · ");
      overloadEl.innerHTML =
        `<span class="tk-overload-days">${daysJoined}</span> — vượt ngưỡng ${OVERLOAD_LIMIT} phút/ngày`;
    }

    // Các thanh tiến độ mục tiêu tuần
    var goalsEl = document.getElementById("tk-goals-list");
    if (stats.goalStats.length === 0) {
      goalsEl.innerHTML =
        '<div class="rv-empty-box">Chưa có mục tiêu tuần nào. Bấm "Tiến độ mục tiêu ›" để thiết lập tối đa 3 mục tiêu.</div>';
    } else {
      goalsEl.innerHTML = stats.goalStats
        .map(function (gs) {
          var g = gs.goal;
          var colorKey = g.colorKey || g.id || "mt1";
          var titleText = `${g.code} — ${g.name}`;
          var statText = `${gs.used}/${gs.budget} phút · ${gs.pct}%`;
          var clampedVal = Math.min(gs.used, gs.budget);

          return `
            <div class="tk-goal-item">
              <div class="tk-goal-top">
                <span class="tk-goal-title">${S.escapeHtml(titleText)}</span>
                <span class="tk-goal-stat">${S.escapeHtml(statText)}</span>
              </div>
              <progress
                class="tk-progress is-${S.escapeHtml(colorKey)}"
                value="${clampedVal}"
                max="${gs.budget}"
                aria-label="${S.escapeHtml(`${titleText}: ${gs.pct}%`)}"
              ></progress>
            </div>
          `;
        })
        .join("");
    }

    // Banner kiểm toán bận ảo
    var bannerEl = document.getElementById("tk-audit-banner");
    var auditTextEl = document.getElementById("tk-audit-text");
    bannerEl.classList.toggle("is-warning", stats.isFakeBusy);

    if (stats.isFakeBusy) {
      auditTextEl.textContent =
        `Cảnh báo bận ảo: Việc lẻ chiếm ${stats.oddPct}% thời gian (${stats.oddMinutes} phút) trong khi tiến độ mục tiêu chỉ đạt ${stats.overallGoalPct}% (ngưỡng: việc lẻ từ 50% và mục tiêu đạt dưới 33%).`;
    } else {
      auditTextEl.textContent =
        `Việc lẻ chiếm ${stats.oddPct}% thời gian (${stats.oddMinutes} phút) — chưa chạm ngưỡng bận ảo (việc lẻ từ 50% và mục tiêu đạt dưới 33%).`;
    }

    // Cập nhật lại modal chi tiết KPI nếu đang mở
    if (currentModalFilter) {
      renderKpiModalBody(currentModalFilter);
    }
  }

  // Bước 3 — View Weekly Statistics: lọc và hiển thị danh sách việc khi bấm vào 3 thẻ KPI đầu
  function renderKpiModalBody(filterType) {
    var state = S.load();
    var allTasks = state.tasks || [];
    var titleMap = {
      important: "Việc quan trọng trong tuần",
      "non-important": "Việc không quan trọng trong tuần",
      all: "Tất cả việc trong tuần",
    };
    var filtered = allTasks.filter(function (t) {
      if (filterType === "important") return !!t.important;
      if (filterType === "non-important") return !t.important;
      return true;
    });
    var doneCount = filtered.filter(function (t) {
      return !!t.done;
    }).length;
    var minsTotal = filtered.reduce(function (s, t) {
      return s + (Number(t.minutes) || 0);
    }, 0);

    document.getElementById("tk-list-modal-title").textContent =
      titleMap[filterType] || "Danh sách việc";
    document.getElementById("tk-list-modal-sub").textContent =
      `Đã xong ${doneCount}/${filtered.length} việc · Tổng ${minsTotal} phút`;

    var listEl = document.getElementById("tk-list-modal-items");
    if (filtered.length === 0) {
      listEl.innerHTML =
        '<div class="rv-empty-box">Không có việc nào trong nhóm này.</div>';
      return;
    }

    listEl.innerHTML = filtered
      .map(function (t) {
        var colorKey = S.getGoalColorKey(state, t.goalId);
        var badgeText = S.getGoalBadgeText(state, t.goalId);
        var dayLabel = `${getDayShortLabel(t.date)} ${formatShortDate(t.date)}`;
        var metaText = `${dayLabel} · ${t.group || "Chung"} · ${t.done ? "Đã xong" : "Chưa xong"}`;

        return `
          <div class="rv-day-popup-item" data-tk-task-id="${S.escapeHtml(t.id)}">
            <span class="rv-day-popup-bar is-${S.escapeHtml(colorKey)}"></span>
            <button
              type="button"
              class="rv-check-circle${t.done ? " is-checked" : ""}"
              data-tk-toggle="${S.escapeHtml(t.id)}"
              aria-label="Đánh dấu xong"
            >${t.done ? "✓" : ""}</button>
            <span class="rv-day-popup-dur">${S.escapeHtml(`${t.minutes} phút`)}</span>
            <div class="rv-day-popup-info">
              <div class="rv-day-popup-name${t.done ? " is-done" : ""}">${S.escapeHtml(t.name)}</div>
              <div class="rv-day-popup-meta">
                <span class="rv-goal-chip is-${S.escapeHtml(colorKey)}">${S.escapeHtml(badgeText)}</span>
                <span>${S.escapeHtml(metaText)}</span>
              </div>
            </div>
          </div>
        `;
      })
      .join("");

    listEl.querySelectorAll("[data-tk-toggle]").forEach(function (btn) {
      btn.addEventListener("click", function (e) {
        e.stopPropagation();
        S.toggleTaskDone(btn.dataset.tkToggle);
        renderStats();
      });
    });

    listEl.querySelectorAll("[data-tk-task-id]").forEach(function (row) {
      row.addEventListener("click", function () {
        closeKpiModal();
        if (window.RVModals && window.RVModals.openTaskDetailModal) {
          window.RVModals.openTaskDetailModal(row.dataset.tkTaskId);
        }
      });
    });
  }

  // Bước 3 — View Weekly Statistics: mở modal danh sách việc theo bộ lọc KPI
  function openKpiModal(filterType) {
    currentModalFilter = filterType;
    renderKpiModalBody(filterType);
    document.getElementById("tk-list-modal-backdrop").hidden = false;
  }

  // Bước 3 — View Weekly Statistics: đóng modal danh sách việc KPI
  function closeKpiModal() {
    currentModalFilter = null;
    document.getElementById("tk-list-modal-backdrop").hidden = true;
  }

  // Khởi tạo trang Thống kê tuần: nạp dữ liệu từ localStorage và gắn sự kiện lọc KPI / thêm việc
  document.addEventListener("DOMContentLoaded", function () {
    S.init();
    if (window.RVSidebar) {
      window.RVSidebar.render("thong-ke");
    }

    renderStats();

    document.querySelectorAll("[data-kpi-filter]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        openKpiModal(btn.dataset.kpiFilter);
      });
    });

    var backdrop = document.getElementById("tk-list-modal-backdrop");
    document
      .getElementById("tk-list-modal-close")
      .addEventListener("click", closeKpiModal);
    document
      .getElementById("tk-list-modal-done")
      .addEventListener("click", closeKpiModal);
    backdrop.addEventListener("click", function (e) {
      if (e.target === backdrop) closeKpiModal();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && currentModalFilter) {
        closeKpiModal();
      }
    });

    document
      .getElementById("tk-total-toggle")
      .addEventListener("click", function () {
        var detail = document.getElementById("tk-total-detail");
        var toggle = document.getElementById("tk-total-toggle");
        if (detail.hidden) {
          detail.hidden = false;
          toggle.setAttribute("aria-expanded", "true");
        } else {
          detail.hidden = true;
          toggle.setAttribute("aria-expanded", "false");
        }
      });

    window.addEventListener("rv:data-changed", function () {
      renderStats();
    });
  });
})();
