var S = window.RVState;
var currentStep = 1;
var draftGoals = [];
var todayNow = new Date();
var todayOffset = (todayNow.getDay() + 6) % 7;
var todayMonday = new Date(todayNow.getFullYear(), todayNow.getMonth(), todayNow.getDate() - todayOffset);
var selectedWeek = makeWeek(todayMonday);
var viewYear = todayNow.getFullYear();
var viewMonth = todayNow.getMonth();

function pad2(number) {
  if (number < 10) {
    return "0" + number;
  }
  return "" + number;
}

function dateText(date) {
  return date.getFullYear() + "-" + pad2(date.getMonth() + 1) + "-" + pad2(date.getDate());
}

function dateLabel(date) {
  return pad2(date.getDate()) + "/" + pad2(date.getMonth() + 1) + "/" + date.getFullYear();
}

function weekNumberOf(monday) {
  var thursday = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + 3);
  var yearStart = new Date(thursday.getFullYear(), 0, 1);
  var dayCount = Math.round((thursday - yearStart) / 86400000) + 1;
  return Math.ceil(dayCount / 7);
}

function makeWeek(monday) {
  var sunday = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + 6);
  var weekNumber = weekNumberOf(monday);
  return {
    code: "W" + pad2(weekNumber),
    start: dateText(monday),
    end: dateText(sunday),
    label: "Tuần " + weekNumber + " · " + dateLabel(monday) + " - " + dateLabel(sunday)
  };
}

function selectWeekRow(row) {
  var rows = document.querySelectorAll(".mt-week-row");
  for (var i = 0; i < rows.length; i++) {
    rows[i].classList.remove("is-selected");
  }
  row.classList.add("is-selected");
  selectedWeek.code = row.dataset.weekCode;
  selectedWeek.start = row.dataset.weekStart;
  selectedWeek.end = row.dataset.weekEnd;
  selectedWeek.label = row.dataset.weekLabel;
  document.getElementById("mt-week-selected").textContent = selectedWeek.label;
}

function renderWeekPicker() {
  document.getElementById("mt-week-month").textContent =
    "Tháng " + (viewMonth + 1) + "/" + viewYear;
  var firstDay = new Date(viewYear, viewMonth, 1);
  var lastDay = new Date(viewYear, viewMonth + 1, 0);
  var offset = (firstDay.getDay() + 6) % 7;
  var monday = new Date(viewYear, viewMonth, 1 - offset);
  var html = "";
  while (monday <= lastDay) {
    var week = makeWeek(monday);
    var rowClass = "mt-week-row";
    if (week.start === selectedWeek.start) {
      rowClass = rowClass + " is-selected";
    }
    html = html + '<button type="button" class="' + rowClass + '"';
    html = html + ' data-week-code="' + week.code + '"';
    html = html + ' data-week-start="' + week.start + '"';
    html = html + ' data-week-end="' + week.end + '"';
    html = html + ' data-week-label="' + week.label + '">';
    for (var i = 0; i < 7; i++) {
      var day = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i);
      if (day.getMonth() === viewMonth) {
        html = html + "<span>" + day.getDate() + "</span>";
      } else {
        html = html + '<span class="is-out">' + day.getDate() + "</span>";
      }
    }
    html = html + "</button>";
    monday = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + 7);
  }
  document.getElementById("mt-week-rows").innerHTML = html;
  var rows = document.querySelectorAll(".mt-week-row");
  for (var j = 0; j < rows.length; j++) {
    rows[j].addEventListener("click", function () {
      selectWeekRow(this);
    });
  }
  document.getElementById("mt-week-selected").textContent = selectedWeek.label;
}

function changeMonth(step) {
  viewMonth = viewMonth + step;
  if (viewMonth < 0) {
    viewMonth = 11;
    viewYear = viewYear - 1;
  }
  if (viewMonth > 11) {
    viewMonth = 0;
    viewYear = viewYear + 1;
  }
  renderWeekPicker();
}

function startWeekPicker() {
  var state = S.load();
  if (state.weekStart) {
    var parts = state.weekStart.split("-");
    var saved = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    if (!isNaN(saved.getTime())) {
      var offset = (saved.getDay() + 6) % 7;
      var monday = new Date(saved.getFullYear(), saved.getMonth(), saved.getDate() - offset);
      selectedWeek = makeWeek(monday);
      viewYear = monday.getFullYear();
      viewMonth = monday.getMonth();
    }
  }
  var prevBtn = document.getElementById("mt-week-prev");
  var nextBtn = document.getElementById("mt-week-next");
  if (!prevBtn.dataset.bound) {
    prevBtn.dataset.bound = "1";
    prevBtn.addEventListener("click", function () { changeMonth(-1); });
  }
  if (!nextBtn.dataset.bound) {
    nextBtn.dataset.bound = "1";
    nextBtn.addEventListener("click", function () { changeMonth(1); });
  }
  renderWeekPicker();
}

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

function formatNumberVi(number) {
  var value = Number(number);
  if (!value) {
    value = 0;
  }
  return value.toLocaleString("vi-VN");
}

function loadDraftFromState() {
  var state = S.load();
  draftGoals = [];
  for (var i = 0; i < 3; i++) {
    var savedGoal = state.goals[i];
    if (!savedGoal) {
      savedGoal = {};
    }
    var budget = Number(savedGoal.budgetMinutes);
    if (!budget) {
      var defaultBudgets = [450, 300, 250];
      budget = defaultBudgets[i];
    }
    var goal = {
      id: "mt" + (i + 1),
      code: "MT" + (i + 1),
      name: savedGoal.name || "",
      budgetMinutes: budget,
      colorKey: "mt" + (i + 1)
    };
    draftGoals.push(goal);
  }
  document.getElementById("mt-input-1").value = draftGoals[0].name;
  document.getElementById("mt-input-2").value = draftGoals[1].name;
  document.getElementById("mt-input-3").value = draftGoals[2].name;
}

function syncStep1ToDraft() {
  draftGoals[0].name = document.getElementById("mt-input-1").value.trim();
  draftGoals[1].name = document.getElementById("mt-input-2").value.trim();
  draftGoals[2].name = document.getElementById("mt-input-3").value.trim();
}

function syncStep2ToDraft() {
  var container = document.getElementById("mt-budget-fields");
  if (!container) {
    return;
  }
  var inputs = container.querySelectorAll("[data-budget-id]");
  for (var i = 0; i < inputs.length; i++) {
    var goal = findDraftGoalById(inputs[i].dataset.budgetId);
    var value = Number(inputs[i].value);
    if (goal && value > 0) {
      goal.budgetMinutes = value;
    }
  }
}

function getActiveDraftGoals() {
  var activeGoals = [];
  for (var i = 0; i < draftGoals.length; i++) {
    if (draftGoals[i].name.length > 0) {
      activeGoals.push(draftGoals[i]);
    }
  }
  return activeGoals;
}

function showError(message) {
  var errorBox = document.getElementById("mt-error");
  if (!message) {
    errorBox.hidden = true;
    return;
  }
  errorBox.textContent = message;
  errorBox.hidden = false;
}

function findDraftGoalById(id) {
  for (var i = 0; i < draftGoals.length; i++) {
    if (draftGoals[i].id === id) {
      return draftGoals[i];
    }
  }
  return null;
}

function updateBudgetTotal() {
  var container = document.getElementById("mt-budget-fields");
  var inputs = container.querySelectorAll("[data-budget-id]");
  var total = 0;
  for (var i = 0; i < inputs.length; i++) {
    var value = Number(inputs[i].value);
    if (!value || value < 0) {
      value = 0;
    }
    total = total + value;
    var goal = findDraftGoalById(inputs[i].dataset.budgetId);
    if (goal) {
      goal.budgetMinutes = value;
    }
  }
  var summary = document.getElementById("mt-budget-summary");
  summary.textContent =
    "Tổng quỹ: " + formatNumberVi(total) + " / 10.080 phút trong tuần.";
  if (total > 10080) {
    summary.style.color = "#D64545";
    summary.style.fontWeight = "700";
  } else {
    summary.style.color = "";
    summary.style.fontWeight = "";
  }
}

function renderStep2() {
  var activeGoals = getActiveDraftGoals();
  var container = document.getElementById("mt-budget-fields");
  var html = "";
  for (var i = 0; i < activeGoals.length; i++) {
    var goal = activeGoals[i];
    html = html + '<div class="mt-budget-box">';
    html = html + '<div class="mt-budget-top">';
    html = html + '<span class="rv-goal-chip is-' + goal.colorKey + '">';
    html = html + escapeHtml(goal.code);
    html = html + "</span>";
    html = html + '<span class="mt-budget-mins">';
    html = html + '<input class="rv-input mt-budget-input" id="mt-budget-' + goal.id + '"';
    html = html + ' data-budget-id="' + goal.id + '"';
    html = html + ' type="number" min="10" max="10080" value="' + goal.budgetMinutes + '"';
    html = html + ' style="width:90px;min-width:90px;max-width:90px;flex:0 0 90px;height:36px;padding:0 8px;box-sizing:border-box;text-align:right;font-weight:700"';
    html = html + ' aria-label="Quỹ phút ' + escapeHtml(goal.code) + '">';
    html = html + '<span class="mt-budget-unit">phút</span>';
    html = html + "</span>";
    html = html + "</div>";
    html = html + '<label class="mt-budget-name" for="mt-budget-' + goal.id + '" title="' + escapeHtml(goal.name) + '">';
    html = html + escapeHtml(goal.name);
    html = html + "</label>";
    html = html + "</div>";
  }
  container.innerHTML = html;

  var inputs = container.querySelectorAll("[data-budget-id]");
  for (var j = 0; j < inputs.length; j++) {
    inputs[j].addEventListener("input", updateBudgetTotal);
  }
  updateBudgetTotal();
}

function renderStep3() {
  var activeGoals = getActiveDraftGoals();
  var names = [];
  for (var i = 0; i < activeGoals.length; i++) {
    names.push(activeGoals[i].name);
  }
  var summaryText = activeGoals.length + " mục tiêu: " + names.join(" · ");
  summaryText = summaryText + ". Việc gắn mục tiêu được tính tiến độ, ";
  summaryText = summaryText + "việc lẻ nhiều quá sẽ bị cảnh báo bận ảo.";
  document.getElementById("mt-confirm-summary").textContent = summaryText;

  var html = "";
  for (var j = 0; j < activeGoals.length; j++) {
    var goal = activeGoals[j];
    html = html + '<div class="mt-confirm-item">';
    html = html + '<div class="mt-confirm-top">';
    html = html + '<span class="rv-goal-chip is-' + goal.colorKey + '">';
    html = html + escapeHtml(goal.code);
    html = html + "</span>";
    html = html + '<span class="mt-confirm-mins">';
    html = html + formatNumberVi(goal.budgetMinutes) + " phút";
    html = html + "</span>";
    html = html + "</div>";
    html = html + '<span class="mt-confirm-name" title="' + escapeHtml(goal.name) + '">';
    html = html + escapeHtml(goal.name);
    html = html + "</span>";
    html = html + "</div>";
  }
  document.getElementById("mt-confirm-list").innerHTML = html;
}

function getTotalBudget(activeGoals) {
  var total = 0;
  for (var i = 0; i < activeGoals.length; i++) {
    var budget = Number(activeGoals[i].budgetMinutes);
    if (budget) {
      total = total + budget;
    }
  }
  return total;
}

function goToStep(step) {
  syncStep1ToDraft();
  if (currentStep === 2) {
    syncStep2ToDraft();
  }
  var activeGoals = getActiveDraftGoals();

  if (step > 1 && activeGoals.length === 0) {
    showError("Vui lòng nhập ít nhất 1 mục tiêu trước khi tiếp tục.");
    return;
  }
  if (step === 3) {
    if (getTotalBudget(activeGoals) > 10080) {
      showError("Tổng quỹ vượt quá 10.080 phút trong tuần, giảm lại đã.");
      return;
    }
  }

  showError(null);
  currentStep = step;

  var dots = document.querySelectorAll(".mt-step-dot");
  for (var i = 0; i < dots.length; i++) {
    var dotStep = Number(dots[i].dataset.step);
    if (dotStep <= currentStep) {
      dots[i].classList.add("is-active");
    } else {
      dots[i].classList.remove("is-active");
    }
  }

  document.getElementById("mt-step-1").hidden = currentStep !== 1;
  document.getElementById("mt-step-2").hidden = currentStep !== 2;
  document.getElementById("mt-step-3").hidden = currentStep !== 3;

  if (currentStep === 2) {
    renderStep2();
  }
  if (currentStep === 3) {
    renderStep3();
  }
}

function confirmGoals() {
  syncStep1ToDraft();
  syncStep2ToDraft();
  var activeGoals = getActiveDraftGoals();
  if (activeGoals.length === 0) {
    showError("Vui lòng nhập ít nhất 1 mục tiêu.");
    goToStep(1);
    return;
  }
  if (getTotalBudget(activeGoals) > 10080) {
    showError("Tổng quỹ vượt quá 10.080 phút trong tuần, giảm lại đã.");
    goToStep(2);
    return;
  }
  var state = S.load();
  state.goals = draftGoals;
  state.weekCode = selectedWeek.code;
  state.weekStart = selectedWeek.start;
  state.weekEnd = selectedWeek.end;
  var todayText = S.formatDateYMD(new Date());
  state.todayDate = todayText;
  if (todayText >= selectedWeek.start && todayText <= selectedWeek.end) {
    state.selectedDate = todayText;
  } else {
    state.selectedDate = selectedWeek.start;
  }
  S.save(state);
  window.RVToast.show("Đã chốt mục tiêu tuần!");
  window.location.href = "../2-lich/index.html";
}

function resetToBlankWeek() {
  if (!window.confirm("Tuần mới sẽ xóa mục tiêu, việc và phiên focus hiện tại. Tiếp tục?")) return;
  S.resetToBlankWeek();
  var now = new Date();
  var offset = (now.getDay() + 6) % 7;
  var monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - offset);
  selectedWeek = makeWeek(monday);
  viewYear = now.getFullYear();
  viewMonth = now.getMonth();
  renderWeekPicker();
  loadDraftFromState();
  goToStep(1);
  window.RVToast.show("Đã chuyển sang tuần mới (bản trắng).");
}


function startGoalPage() {
  S.init();
  window.RVSidebar.render("chot-muc-tieu");
  loadDraftFromState();
  startWeekPicker();

  var params = new URLSearchParams(window.location.search);
  var stepFromUrl = Number(params.get("step"));
  if (stepFromUrl === 2 || stepFromUrl === 3) {
    goToStep(stepFromUrl);
  } else {
    goToStep(1);
  }

  var dots = document.querySelectorAll(".mt-step-dot");
  for (var i = 0; i < dots.length; i++) {
    dots[i].addEventListener("click", function () {
      goToStep(Number(this.dataset.step));
    });
  }

  document.getElementById("mt-next-1").addEventListener("click", function () {
    goToStep(2);
  });
  document.getElementById("mt-back-2").addEventListener("click", function () {
    goToStep(1);
  });
  document.getElementById("mt-next-2").addEventListener("click", function () {
    goToStep(3);
  });
  document.getElementById("mt-back-3").addEventListener("click", function () {
    goToStep(2);
  });
  document.getElementById("mt-confirm-btn").addEventListener("click", confirmGoals);
  document.getElementById("mt-btn-blank").addEventListener("click", resetToBlankWeek);
}

window.addEventListener("rv:data-changed", function () { loadDraftFromState(); startWeekPicker(); });
document.addEventListener("DOMContentLoaded", startGoalPage);
