(function () {
  "use strict";

  var S = window.RVState;
  var OVERLOAD_LIMIT = 240;
  var DAY_SHORT = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];
  var MONTH_NAMES = ["Tháng 1", "Tháng 2", "Tháng 3", "Tháng 4", "Tháng 5", "Tháng 6", "Tháng 7", "Tháng 8", "Tháng 9", "Tháng 10", "Tháng 11", "Tháng 12"];

  function escapeHtml(str) {
    return S.escapeHtml ? S.escapeHtml(str) : String(str == null ? "" : str).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  function formatShortDate(ds) {
    var parts = String(ds || "").split("-");
    return parts.length === 3 ? parts[2] + "/" + parts[1] : ds;
  }

  function formatFullDate(ds) {
    var parts = String(ds || "").split("-");
    return parts.length === 3 ? parts[2] + "/" + parts[1] + "/" + parts[0] : ds;
  }

  function getDayShortLabel(ds) {
    var d = new Date(ds + "T00:00:00");
    return isNaN(d.getTime()) ? ds : DAY_SHORT[d.getDay()];
  }

  function getWeekRange(state) {
    var start = new Date(state.weekStart + "T00:00:00");
    var days = [];
    for (var i = 0; i < 5; i++) {
      var d = new Date(start);
      d.setDate(d.getDate() + i);
      days.push(d.toISOString().split("T")[0]);
    }
    return days;
  }

  function renderHeader(state) {
    var titleEl = document.getElementById("pageTitle");
    var subEl = document.querySelector(".subtitle");
    var budgetEl = document.getElementById("lich-budget-hint");
    
    if (titleEl) {
      titleEl.textContent = `Lịch tuần${state.weekCode ? ` (${state.weekCode})` : ""}`;
    }
    if (subEl) {
      subEl.textContent = `${formatShortDate(state.weekStart)} – ${formatFullDate(state.weekEnd)}`;
    }
    if (budgetEl) {
      var totalBudget = (state.goals || []).reduce((s, g) => s + (Number(g.budgetMinutes) || 0), 0);
      var totalUsed = (state.tasks || []).reduce((s, t) => s + (Number(t.minutes) || 0), 0);
      if (totalBudget > 0) {
        budgetEl.innerHTML = `Quỹ thời gian: <strong>còn ${Math.max(0, totalBudget - totalUsed)}/${totalBudget} phút</strong>`;
        budgetEl.hidden = false;
      } else {
        budgetEl.hidden = true;
      }
    }
  }

  function renderMiniCalendar(state) {
    var calEl = document.getElementById("lich-mini-cal-grid");
    var monthTitleEl = document.getElementById("month-title");
    if (!calEl || !monthTitleEl) return;

    var d = new Date(state.selectedDate + "T00:00:00");
    var year = d.getFullYear();
    var month = d.getMonth();
    monthTitleEl.textContent = MONTH_NAMES[month] + " " + year;

    var firstDay = new Date(year, month, 1);
    var lastDay = new Date(year, month + 1, 0);
    var startDay = firstDay.getDay() === 0 ? 6 : firstDay.getDay() - 1; // Mon=0
    var totalDays = lastDay.getDate();

    var html = '<span class="cname">T2</span><span class="cname">T3</span><span class="cname">T4</span><span class="cname">T5</span><span class="cname">T6</span><span class="cname red">T7</span><span class="cname red">CN</span>';
    
    // Empty slots before start
    for (var i = 0; i < startDay; i++) {
      html += '<span class="cday muted"></span>';
    }

    var weekDays = getWeekRange(state);
    for (var day = 1; day <= totalDays; day++) {
      var dateStr = year + "-" + String(month + 1).padStart(2, "0") + "-" + String(day).padStart(2, "0");
      var isWeek = weekDays.indexOf(dateStr) !== -1;
      var isToday = dateStr === state.todayDate;
      var classes = "cday";
      if (isWeek) classes += " week";
      if (isToday) classes += " today";
      if (day === 1 && isWeek) classes += " start";
      if (day === totalDays && isWeek) classes += " end";
      
      html += '<span class="' + classes + '">' + (isToday ? '<span>' + day + '</span>' : day) + '</span>';
    }
    calEl.innerHTML = html;
  }

  function renderUpcoming(state) {
    var listEl = document.getElementById("lich-upcoming-list");
    if (!listEl) return;
    
    var tasks = (state.tasks || []).filter(function(t) { return !t.done; }).sort(function(a, b) { return a.date.localeCompare(b.date); });
    if (tasks.length === 0) {
      listEl.innerHTML = '<div class="rv-empty-box">Chưa có việc sắp tới.</div>';
      return;
    }

    listEl.innerHTML = tasks.slice(0, 5).map(function(t) {
      var colorKey = S.getGoalColorKey(state, t.goalId);
      var badgeText = S.getGoalBadgeText(state, t.goalId);
          const colorClass = (colorKey === "none" ? "gray" : (colorKey === "mt2" ? "blue" : (colorKey === "mt3" ? "orange" : "green")));
          return `
            <div class="up-item">
              <span class="tag ${colorClass}">${S.escapeHtml(badgeText)}</span>
              <p class="up-title">${S.escapeHtml(t.name)}</p>
              <span class="up-date">${getDayShortLabel(t.date)}<br>${formatShortDate(t.date)}</span>
            </div>
          `;
        }).join("");
    }
  }

  function renderDaysRow(state) {
    var rowEl = document.getElementById("lich-days-row");
    if (!rowEl) return;

    var weekDays = getWeekRange(state);
    rowEl.innerHTML = weekDays.map(function(ds) {
      var dayTasks = (state.tasks || []).filter(function(t) { return t.date === ds; });
      var totalMin = dayTasks.reduce(function(s, t) { return s + (Number(t.minutes) || 0); }, 0);
      var isOverload = totalMin > OVERLOAD_LIMIT;
      var isActive = ds === state.selectedDate;
      
      return `
        <div class="day-box${isActive ? " active" : ""}" data-date="${ds}">
          <div class="day-head">
            <div class="day-title"><strong>${getDayShortLabel(ds)}</strong><span>${formatShortDate(ds)}</span></div>
            <p class="meta">${dayTasks.length} việc • ${totalMin} phút${isOverload ? ' • <span class="red">Quá tải</span>' : ''}</p>
          </div>
          <ul class="tasks">
            ${dayTasks.slice(0, 3).map(t => `<li>${S.escapeHtml(t.name)}</li>`).join("")}
          </ul>
          ${dayTasks.length > 3 ? `<span class="more">+${dayTasks.length - 3} việc nữa</span>` : ""}
          ${dayTasks.length === 0 ? '<div class="empty">Chưa có việc</div>' : ""}
        </div>
      `;
    }).join("");

    rowEl.querySelectorAll("[data-date]").forEach(function(box) {
      box.addEventListener("click", function() {
        openDayDetail(box.dataset.date);
      });
    });
  }

  function openDayDetail(dateStr) {
    var state = S.load();
    state.selectedDate = dateStr;
    S.save(state);
    renderAll(state);
  }

  function renderDetailCard(state) {
    var ds = state.selectedDate;
    var dayTasks = (state.tasks || []).filter(function(t) { return t.date === ds; });
    var totalMin = dayTasks.reduce(function(s, t) { return s + (Number(t.minutes) || 0); }, 0);
    var doneCount = dayTasks.filter(function(t) { return t.done; }).length;
    var isOverload = totalMin > OVERLOAD_LIMIT;

    document.getElementById("lich-detail-date").textContent = getDayShortLabel(ds) + ", " + formatShortDate(ds);
    var overloadEl = document.getElementById("lich-detail-overload");
    if (isOverload) {
      overloadEl.textContent = totalMin + " phút • Quá tải";
      overloadEl.hidden = false;
    } else {
      overloadEl.hidden = true;
    }

    var listEl = document.getElementById("lich-todo-list");
    if (dayTasks.length === 0) {
      listEl.innerHTML = '<div class="rv-empty-box">Chưa có việc nào trong ngày này.</div>';
    } else {
      listEl.innerHTML = dayTasks.map(function(t) {
        var colorKey = S.getGoalColorKey(state, t.goalId);
        var badgeText = S.getGoalBadgeText(state, t.goalId);
        const tagClass = (colorKey === "none" ? "gray" : (colorKey === "mt2" ? "blue" : (colorKey === "mt3" ? "orange" : "green")));
        return `
          <div class="todo${t.done ? " done" : ""}" data-task-id="${S.escapeHtml(t.id)}">
            <div class="todo-left">
              <button type="button" class="rv-check-circle${t.done ? " is-checked" : ""}" data-toggle-task="${S.escapeHtml(t.id)}">${t.done ? "✓" : ""}</button>
              <div>
                <p class="todo-name">${S.escapeHtml(t.name)}</p>
                <div class="todo-sub">
                  <span>${t.minutes} phút</span>
                  <span class="tag ${tagClass}">${S.escapeHtml(badgeText)}</span>
                </div>
              </div>
            </div>
            <span class="pill ${t.done ? "green" : "orange"}">${t.done ? "Đã xong" : "Chưa xong"}</span>
          </div>
        `;
      }).join("");
    }

    listEl.querySelectorAll("[data-toggle-task]").forEach(function(btn) {
      btn.addEventListener("click", function(e) {
        e.stopPropagation();
        S.toggleTaskDone(btn.dataset.toggleTask);
        renderAll(S.load());
      });
    });
    listEl.querySelectorAll("[data-task-id]").forEach(function(row) {
      row.addEventListener("click", function() {
        if (window.RVModals && window.RVModals.openTaskDetailModal) {
          window.RVModals.openTaskDetailModal(row.dataset.taskId);
        }
      });
    });

    var summaryEl = document.getElementById("lich-summary");
    if (dayTasks.length > 0) {
      summaryEl.textContent = "Đã xong " + doneCount + "/" + dayTasks.length + " việc hôm nay";
      summaryEl.hidden = false;
    } else {
      summaryEl.hidden = true;
    }

    // Goals section
    var goalsSection = document.getElementById("lich-goals-section");
    var goalsList = document.getElementById("lich-goals-list");
    var goals = (state.goals || []).filter(function(g) { return g.name && g.name.trim(); });
    if (goals.length > 0) {
      goalsSection.hidden = false;
      goalsList.innerHTML = goals.map(function(g) {
        var used = (state.tasks || []).filter(function(t) { return t.goalId === g.id; }).reduce(function(s, t) { return s + (Number(t.minutes) || 0); }, 0);
        var pct = Math.round((used / g.budgetMinutes) * 100);
        var colorKey = g.colorKey || g.id;
        return (
          '<div class="goal-row">' +
          '<span class="gname">' + escapeHtml(g.code) + '</span>' +
          '<div class="bar"><div class="fill ' + (colorKey === "mt1" ? "green" : (colorKey === "mt2" ? "blue" : "orange")) + '" style="width: ' + Math.min(pct, 100) + '%;"></div></div>' +
          '<span class="gstat">' + used + '/' + g.budgetMinutes + ' • ' + pct + '%</span>' +
          '</div>'
        );
      }).join("");
    } else {
      goalsSection.hidden = true;
    }
  }

  function renderDayView(state) {
    var ds = state.selectedDate;
    document.getElementById("day-view-current-text").textContent = getDayShortLabel(ds) + ", " + formatFullDate(ds);
    document.getElementById("day-detail-date").textContent = getDayShortLabel(ds) + ", " + formatShortDate(ds);
    
    var dayTasks = (state.tasks || []).filter(function(t) { return t.date === ds; });
    var totalMin = dayTasks.reduce(function(s, t) { return s + (Number(t.minutes) || 0); }, 0);
    var doneCount = dayTasks.filter(function(t) { return t.done; }).length;
    var isOverload = totalMin > OVERLOAD_LIMIT;

    document.getElementById("day-total-min").textContent = totalMin + " phút";
    document.getElementById("day-done-count").textContent = doneCount + "/" + dayTasks.length;
    
    var goalMin = dayTasks.filter(function(t) { return t.goalId; }).reduce(function(s, t) { return s + (Number(t.minutes) || 0); }, 0);
    document.getElementById("day-goal-min").textContent = goalMin + " phút";

    var overloadBox = document.getElementById("day-overload-box");
    if (isOverload) {
      overloadBox.hidden = false;
      document.getElementById("day-overload-val").textContent = "Quá tải +" + (totalMin - OVERLOAD_LIMIT);
    } else {
      overloadBox.hidden = true;
    }

    var listEl = document.getElementById("day-todo-list");
    if (dayTasks.length === 0) {
      listEl.innerHTML = '<div class="rv-empty-box">Chưa có việc nào trong ngày này.</div>';
    } else {
      listEl.innerHTML = dayTasks.map(function(t) {
        var colorKey = S.getGoalColorKey(state, t.goalId);
        var badgeText = S.getGoalBadgeText(state, t.goalId);
        return (
          '<div class="todo' + (t.done ? " done" : "") + '" data-task-id="' + escapeHtml(t.id) + '">' +
          '<div class="todo-left">' +
          '<button type="button" class="rv-check-circle' + (t.done ? " is-checked" : "") + '" data-toggle-task="' + escapeHtml(t.id) + '">' + (t.done ? "✓" : "") + '</button>' +
          '<div>' +
          '<p class="todo-name">' + escapeHtml(t.name) + '</p>' +
          '<p class="todo-sub">' + t.minutes + ' phút • ' + escapeHtml(badgeText) + ' • ' + (t.group || "Chung") + ' • ' + (t.done ? "Đã xong" : "Chưa xong") + '</p>' +
          '</div>' +
          '</div>' +
          '</div>'
        );
      }).join("");
    }
    
    listEl.querySelectorAll("[data-toggle-task]").forEach(function(btn) {
      btn.addEventListener("click", function(e) {
        e.stopPropagation();
        S.toggleTaskDone(btn.dataset.toggleTask);
        renderAll(S.load());
      });
    });
    listEl.querySelectorAll("[data-task-id]").forEach(function(row) {
      row.addEventListener("click", function() {
        if (window.RVModals && window.RVModals.openTaskDetailModal) {
          window.RVModals.openTaskDetailModal(row.dataset.taskId);
        }
      });
    });

    var summaryEl = document.getElementById("day-summary");
    if (dayTasks.length > 0) {
      summaryEl.textContent = "Đã xong " + doneCount + "/" + dayTasks.length + " việc hôm nay";
      summaryEl.hidden = false;
    } else {
      summaryEl.hidden = true;
    }
  }

  function renderAll(state) {
    renderHeader(state);
    renderMiniCalendar(state);
    renderUpcoming(state);
    renderDaysRow(state);
    renderDetailCard(state);
    renderDayView(state);
  }

  document.addEventListener("DOMContentLoaded", function() {
    S.init();
    var state = S.load();
    renderAll(state);

    document.querySelectorAll(".btn-add").forEach(function(b) {
      b.addEventListener("click", function() {
        window.RVModals.openTaskModal({ date: state.selectedDate });
      });
    });

    window.addEventListener("rv:data-changed", function() {
      renderAll(S.load());
    });
  });
})();
