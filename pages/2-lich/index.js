(function (global) {
  "use strict";

  function addDays(ds, n) {
    var d = new Date(ds + "T00:00:00");
    d.setDate(d.getDate() + n);
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }

  function getMonday(ds) {
    var d = new Date(ds + "T00:00:00");
    return addDays(ds, -((d.getDay() + 6) % 7));
  }

  function shortDate(ds) {
    return ds.slice(8, 10) + "/" + ds.slice(5, 7);
  }

  function renderWeekView(state, helpers) {
    var S = global.RVState;
    var weekView = document.getElementById("weekView");
    if (!weekView || !S) return;

    var selDate = state.selectedDate;
    var mon = getMonday(selDate);

    helpers.renderMiniCal(weekView.querySelector(".left-col .card:first-child"), state);

    var upList = weekView.querySelector(".up-list");
    var tagColors = { mt1: "green", mt2: "blue", mt3: "orange", none: "gray", le: "gray" };
    var dayNames = ["Chủ Nhật", "Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy"];
    if (upList) {
      var list = (state.tasks || [])
        .filter(function (t) { return !t.done && t.date >= state.todayDate; })
        .sort(function (a, b) { return a.date.localeCompare(b.date); })
        .slice(0, 4);

      upList.innerHTML = !list.length
        ? '<div class="empty">Không có việc sắp tới</div>'
        : list.map(function (t) {
            var dObj = new Date(t.date + "T00:00:00");
            return (
              '<div class="up-item" data-up-id="' + t.id + '" style="cursor:pointer;">' +
                '<span class="tag ' + (tagColors[S.getGoalColorKey(state, t.goalId)] || "gray") + '">' + S.getGoalBadgeText(state, t.goalId) + '</span>' +
                '<p class="up-title">' + S.escapeHtml(t.name) + '</p>' +
                '<span class="up-date">' + dayNames[dObj.getDay()] + '<br>' + shortDate(t.date) + '</span>' +
              '</div>'
            );
          }).join("");

      upList.querySelectorAll("[data-up-id]").forEach(function (el) {
        el.addEventListener("click", function () { global.RVModals?.openTaskDetailModal(el.dataset.upId); });
      });
    }


    var dayLabels = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];
    var daysRow = weekView.querySelector(".days-row");
    if (daysRow) {
      daysRow.innerHTML = dayLabels.map(function (lbl, i) {
        var ds = addDays(mon, i);
        var st = S.getDayStats(state, ds);
        return (
          '<div class="day-box' + (ds === selDate ? " active" : "") + '" data-ds="' + ds + '" style="cursor:pointer;">' +
            '<div class="day-head">' +
              '<div class="day-title"><strong>' + lbl + '</strong><span>' + shortDate(ds) + '</span></div>' +
              '<p class="meta">' + st.count + ' việc • ' + st.totalMinutes + ' phút' + (st.overload ? ' • <span class="red">Quá tải</span>' : '') + '</p>' +
            '</div>' +
            (st.count === 0
              ? '<div class="empty">Chưa có việc</div>'
              : '<ul class="tasks">' + st.tasks.slice(0, 3).map(function (t) {
                  return '<li style="' + (t.done ? "text-decoration:line-through;opacity:.6;" : "") + '">' + S.escapeHtml(t.name) + '</li>';
                }).join("") + '</ul>' +
                (st.count > 3 ? '<span class="more">+' + (st.count - 3) + ' việc nữa</span>' : '')) +
          '</div>'
        );
      }).join("");

      daysRow.querySelectorAll(".day-box").forEach(function (box) {
        box.addEventListener("click", function () { helpers.selectDate(box.dataset.ds); });
      });
    }

    helpers.renderDetailCard(weekView.querySelector(".card.detail"), state);
  }

  global.RVWeekView = { render: renderWeekView };
})(window);
(function (global) {
  "use strict";

  function renderDayView(state, helpers) {
    var S = global.RVState;
    var dayView = document.getElementById("dayView");
    if (!dayView || !S) return;

    var selDate = state.selectedDate;
    var stat = S.getDayStats(state, selDate);


    var curDayEl = dayView.querySelector(".current-day-text");
    if (curDayEl) curDayEl.textContent = S.formatFullDateVi(selDate);

    var goalMins = stat.tasks.reduce(function (sum, t) { return t.goalId ? sum + Number(t.minutes) : sum; }, 0);
    var boxes = dayView.querySelectorAll(".stats-row .stat-box");
    if (boxes.length >= 4) {
      boxes[0].querySelector(".stat-val").textContent = stat.totalMinutes + " phút";
      boxes[1].querySelector(".stat-val").textContent = stat.doneCount + "/" + stat.count;
      boxes[2].querySelector(".stat-val").textContent = goalMins + " phút";
      boxes[3].classList.toggle("overload", stat.overload);
      boxes[3].querySelector(".stat-val").textContent = stat.overload
        ? "Quá tải +" + stat.overloadBy
        : "Còn " + (240 - stat.totalMinutes) + "p";
    }


    helpers.renderDetailCard(dayView.querySelector(".card.detail"), state);
    helpers.renderMiniCal(dayView.querySelector(".day-cal-card"), state);
  }

  global.RVDayView = { render: renderDayView };
})(window);
(function (global) {
  "use strict";

  function shortDate(ds) {
    return ds.slice(8, 10) + "/" + ds.slice(5, 7);
  }

  function renderMonthView(state, helpers) {
    var S = global.RVState;
    var grid = document.getElementById("lt-days-grid");
    if (!grid || !S) return;

    var y = helpers.getViewYear();
    var m = helpers.getViewMonth();
    document.getElementById("lt-month-title").textContent = "Tháng " + (m + 1) + "/" + y;

    var firstDay = new Date(y, m, 1);
    var startOffset = (firstDay.getDay() + 6) % 7;
    var totalCells = startOffset + new Date(y, m + 1, 0).getDate() > 35 ? 42 : 35;

    var html = "", totalTasks = 0, totalMins = 0, busiest = null, overloadDays = [];
    for (var i = 0; i < totalCells; i++) {
      var d = new Date(y, m, 1 - startOffset + i);
      var ds = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
      var st = S.getDayStats(state, ds);

      totalTasks += st.count;
      totalMins += st.totalMinutes;
      if (st.totalMinutes > 0 && (!busiest || st.totalMinutes > busiest.totalMinutes)) busiest = st;
      if (st.overload) overloadDays.push(shortDate(ds));

      var cls = [
        "lt-day-cell",
        d.getMonth() !== m ? "is-outside" : "",
        ds === state.todayDate ? "is-today" : "",
        st.overload ? "is-overload" : "",
        ds === state.selectedDate ? "is-selected" : ""
      ].join(" ");

      html +=
        '<button type="button" class="' + cls + '" data-date="' + ds + '">' +
          '<span class="lt-day-num">' + d.getDate() + '</span>' +
          '<div class="lt-day-meta ' + (st.count ? "" : "is-empty") + '">' +
            (st.count
              ? st.count + ' việc · ' + st.totalMinutes + ' phút<br>Đã xong ' + st.doneCount + '/' + st.count +
                (st.overload ? ' · <span class="lt-day-overload-tag">Quá tải</span>' : '')
              : 'Chưa có việc') +
          '</div>' +
        '</button>';
    }

    grid.innerHTML = html;
    document.getElementById("kpi-total-tasks").textContent = totalTasks + " việc";
    document.getElementById("kpi-total-mins").textContent = totalMins + " phút";
    document.getElementById("kpi-busiest-day").textContent = busiest ? shortDate(busiest.date) + " · " + busiest.totalMinutes + " phút" : "Chưa có";
    document.getElementById("kpi-overload-days").textContent = overloadDays.length ? overloadDays.length + " ngày · " + overloadDays.join(", ") : "0 ngày";

    grid.querySelectorAll(".lt-day-cell").forEach(function (btn) {
      btn.addEventListener("click", function () {
        helpers.selectDate(btn.dataset.date);
        global.RVModals?.openDayPopupModal(btn.dataset.date);
      });
    });
  }

  global.RVMonthView = { render: renderMonthView };
})(window);
document.addEventListener("DOMContentLoaded", function () {
  "use strict";

  var S = window.RVState;
  if (S) S.init();
  if (window.RVSidebar) window.RVSidebar.render("lich");

  var btnDay = document.getElementById("btnDay");
  var btnWeek = document.getElementById("btnWeek");
  var btnMonth = document.getElementById("btnMonth");
  var dayView = document.getElementById("dayView");
  var weekView = document.getElementById("weekView");
  var monthView = document.getElementById("monthView");
  var weekNav = document.getElementById("weekNav");
  var pageTitle = document.getElementById("pageTitle");

  var currentMode = "week";
  var initState = S ? S.load() : {};
  var initDate = new Date((initState.selectedDate || initState.todayDate || "") + "T00:00:00");
  var viewYear = isNaN(initDate) ? new Date().getFullYear() : initDate.getFullYear();
  var viewMonth = isNaN(initDate) ? new Date().getMonth() : initDate.getMonth();

  function addDays(ds, n) {
    var d = new Date(ds + "T00:00:00");
    d.setDate(d.getDate() + n);
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }

  function selectDate(ds) {
    var st = S.load();
    st.selectedDate = ds;
    S.save(st);
    var d = new Date(ds + "T00:00:00");
    if (!isNaN(d)) { viewYear = d.getFullYear(); viewMonth = d.getMonth(); }
    renderAll();
  }


  var helpers = {
    getViewYear: function () { return viewYear; },
    getViewMonth: function () { return viewMonth; },
    selectDate: selectDate,
    renderMiniCal: function (card, state) {
      if (!card) return;
      card.querySelector(".card-top h2").textContent = "Tháng " + (viewMonth + 1) + "/" + viewYear;
      var arrows = card.querySelectorAll(".arrows button");
      if (arrows[0] && !arrows[0].dataset.b) {
        arrows[0].dataset.b = "1";
        arrows[0].onclick = function () { if (--viewMonth < 0) { viewMonth = 11; viewYear--; } renderAll(); };
      }
      if (arrows[1] && !arrows[1].dataset.b) {
        arrows[1].dataset.b = "1";
        arrows[1].onclick = function () { if (++viewMonth > 11) { viewMonth = 0; viewYear++; } renderAll(); };
      }
      var calEl = card.querySelector(".cal");
      var firstDay = new Date(viewYear, viewMonth, 1);
      var offset = (firstDay.getDay() + 6) % 7;
      var cells = offset + new Date(viewYear, viewMonth + 1, 0).getDate() > 35 ? 42 : 35;
      var dObj = new Date(state.selectedDate + "T00:00:00");
      var mon = addDays(state.selectedDate, -((dObj.getDay() + 6) % 7));
      var sun = addDays(mon, 6);

      var html = '<span class="cname">T2</span><span class="cname">T3</span><span class="cname">T4</span><span class="cname">T5</span><span class="cname">T6</span><span class="cname red">T7</span><span class="cname red">CN</span>';
      for (var i = 0; i < cells; i++) {
        var d = new Date(viewYear, viewMonth, 1 - offset + i);
        var ds = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
        var cls = ["cday", d.getMonth() !== viewMonth ? "muted" : "", (ds >= mon && ds <= sun) ? "week" : "", ds === mon ? "start" : "", ds === sun ? "end" : "", ds === state.selectedDate ? "today" : ""].join(" ");
        html += '<span class="' + cls + '" data-ds="' + ds + '" style="cursor:pointer;"><span>' + d.getDate() + '</span></span>';
      }
      calEl.innerHTML = html;
      calEl.querySelectorAll("[data-ds]").forEach(function (el) { el.onclick = function () { selectDate(el.dataset.ds); }; });
    },
    renderDetailCard: function (card, state) {
      if (!card) return;
      var stat = S.getDayStats(state, state.selectedDate);
      card.querySelector(".badge").textContent = S.formatFullDateVi(state.selectedDate);
      var topBold = card.querySelector(".detail-top .bold");
      topBold.textContent = stat.totalMinutes + " phút" + (stat.overload ? " • Quá tải" : "");
      topBold.className = stat.overload ? "red bold" : "bold";

      var tagColors = { mt1: "green", mt2: "blue", mt3: "orange", none: "gray", le: "gray" };
      var listEl = card.querySelector(".todo-list");
      listEl.innerHTML = !stat.tasks.length
        ? '<p class="empty">Chưa có việc nào trong ngày này.</p>'
        : stat.tasks.map(function (t) {
            return (
              '<div class="todo' + (t.done ? " done" : "") + '" data-id="' + t.id + '" style="cursor:pointer;">' +
                '<div class="todo-left"><input type="checkbox"' + (t.done ? " checked" : "") + '>' +
                  '<div><p class="todo-name">' + S.escapeHtml(t.name) + '</p><p class="todo-sub">' + t.minutes + ' phút • <span class="tag ' + (tagColors[S.getGoalColorKey(state, t.goalId)] || "gray") + '">' + S.getGoalBadgeText(state, t.goalId) + '</span></p></div>' +
                '</div>' +
                '<span class="pill ' + (t.done ? "green" : "orange") + '">' + (t.done ? "Đã xong" : "Chưa xong") + '</span>' +
              '</div>'
            );
          }).join("");

      card.querySelector(".summary").textContent = "Đã xong " + stat.doneCount + "/" + stat.count + " việc hôm nay";
      listEl.querySelectorAll(".todo").forEach(function (row) {
        var id = row.dataset.id;
        row.querySelector("input").onclick = function (e) { e.stopPropagation(); S.toggleTaskDone(id); renderAll(); };
        row.onclick = function () { window.RVModals?.openTaskDetailModal(id); };
      });

      var fillColors = { mt1: "green", mt2: "blue", mt3: "orange" };
      var goalsBox = card.querySelector(".goals");
      if (goalsBox) {
        goalsBox.innerHTML = "<h3>Tiến độ mục tiêu tuần ›</h3>" + (state.goals || []).filter(function (g) { return g && g.name; }).map(function (g) {
          var doneMins = (state.tasks || []).reduce(function (sum, t) { return t.goalId === g.id && t.done && t.date >= state.weekStart && t.date <= state.weekEnd ? sum + Number(t.minutes) : sum; }, 0);
          var pct = Math.min(100, Math.round((doneMins / (Number(g.budgetMinutes) || 1)) * 100));
          return '<div class="goal-row"><span class="gname">' + S.escapeHtml(g.code + " — " + g.name) + '</span><div class="bar"><div class="fill ' + (fillColors[g.id] || "green") + '" style="width:' + pct + '%;"></div></div><span class="gstat">' + doneMins + '/' + g.budgetMinutes + ' • ' + pct + '%</span></div>';
        }).join("");
      }
    }
  };

  function switchTab(mode) {
    currentMode = mode;
    btnDay.classList.toggle("active", mode === "day");
    btnWeek.classList.toggle("active", mode === "week");
    btnMonth.classList.toggle("active", mode === "month");
    dayView.hidden = mode !== "day";
    weekView.hidden = mode !== "week";
    monthView.hidden = mode !== "month";
    weekNav.hidden = mode !== "week";
    pageTitle.textContent = mode === "day" ? "Lịch ngày" : mode === "week" ? "Lịch tuần" : "Lịch tháng";
    renderAll();
  }

  btnDay.onclick = function () { switchTab("day"); };
  btnWeek.onclick = function () { switchTab("week"); };
  btnMonth.onclick = function () { switchTab("month"); };

  var wBtns = weekNav?.querySelectorAll(".btn-week");
  if (wBtns?.[0]) wBtns[0].onclick = function () { selectDate(addDays(S.load().selectedDate, -7)); };
  if (wBtns?.[1]) wBtns[1].onclick = function () { selectDate(addDays(S.load().selectedDate, 7)); };

  var dBtns = dayView?.querySelectorAll(".btn-day-step");
  if (dBtns?.[0]) dBtns[0].onclick = function () { selectDate(addDays(S.load().selectedDate, -1)); };
  if (dBtns?.[1]) dBtns[1].onclick = function () { selectDate(addDays(S.load().selectedDate, 1)); };

  document.getElementById("lt-prev-month")?.addEventListener("click", function () { if (--viewMonth < 0) { viewMonth = 11; viewYear--; } renderAll(); });
  document.getElementById("lt-next-month")?.addEventListener("click", function () { if (++viewMonth > 11) { viewMonth = 0; viewYear++; } renderAll(); });

  function renderAll() {
    if (!S) return;
    var state = S.load();
    var totalBudget = (state.goals || []).filter(function (g) { return g && g.name; }).reduce(function (s, g) { return s + (Number(g.budgetMinutes) || 0); }, 0);
    var subEl = document.querySelector(".subtitle");
    function shortDate(ds) { return ds.slice(8, 10) + "/" + ds.slice(5, 7); }
    if (subEl && state.weekStart && state.weekEnd) {
      subEl.textContent = shortDate(state.weekStart) + "/" + state.weekStart.slice(0, 4) + "-" + shortDate(state.weekEnd) + "/" + state.weekEnd.slice(0, 4) + " • " + (state.weekCode || "");
    }
    var usedMins = (state.tasks || []).reduce(function (s, t) { return t.goalId && t.date >= state.weekStart && t.date <= state.weekEnd ? s + (Number(t.minutes) || 0) : s; }, 0);
    var bEl = document.querySelector(".budget strong");
    if (bEl) bEl.textContent = "còn " + Math.max(0, totalBudget - usedMins) + "/" + totalBudget + " phút";

    if (currentMode === "week") window.RVWeekView?.render(state, helpers);
    if (currentMode === "day") window.RVDayView?.render(state, helpers);
    if (currentMode === "month") window.RVMonthView?.render(state, helpers);
  }

  window.addEventListener("rv:data-changed", renderAll);
  renderAll();
});
