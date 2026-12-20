(function () {
  "use strict";

  var S = window.RVState;
  var currentStep = 1;
  var draftGoals = [];

  function escapeHtml(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatNumberVi(n) {
    return Number(n || 0).toLocaleString("vi-VN");
  }

  function loadDraftFromState() {
    var state = S.load();
    draftGoals = [];
    for (var i = 0; i < 3; i++) {
      var g = state.goals[i] || {};
      draftGoals.push({
        id: "mt" + (i + 1),
        code: "MT" + (i + 1),
        name: g.name || "",
        budgetMinutes: Number(g.budgetMinutes) || 250,
        colorKey: "mt" + (i + 1),
      });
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

  function getActiveDraftGoals() {
    return draftGoals.filter(function (g) {
      return g.name.length > 0;
    });
  }

  function showError(msg) {
    var err = document.getElementById("mt-error");
    if (!msg) {
      err.hidden = true;
      return;
    }
    err.textContent = msg;
    err.hidden = false;
  }

  function renderStep2() {
    var active = getActiveDraftGoals();
    var container = document.getElementById("mt-budget-fields");
    container.innerHTML = active
      .map(function (g) {
        return (
          '<div class="rv-field">' +
          '<label class="rv-label" for="mt-budget-' +
          g.id +
          '">' +
          escapeHtml(g.code + " — " + g.name) +
          "</label>" +
          '<div class="mt-budget-row">' +
          '<input class="rv-input" id="mt-budget-' +
          g.id +
          '" data-budget-id="' +
          g.id +
          '" type="number" min="10" max="10080" value="' +
          g.budgetMinutes +
          '">' +
          '<span class="mt-budget-unit">phút</span>' +
          "</div>" +
          "</div>"
        );
      })
      .join("");

    function updateBudgetTotal() {
      var total = 0;
      container.querySelectorAll("[data-budget-id]").forEach(function (inp) {
        var val = Math.max(0, Number(inp.value) || 0);
        total += val;
        var target = draftGoals.find(function (g) {
          return g.id === inp.dataset.budgetId;
        });
        if (target) target.budgetMinutes = val;
      });
      var summary = document.getElementById("mt-budget-summary");
      summary.textContent =
        "Tổng quỹ: " + formatNumberVi(total) + " / 10.080 phút trong tuần.";
      summary.style.color = total > 10080 ? "#D64545" : "";
      summary.style.fontWeight = total > 10080 ? "700" : "";
    }

    container.querySelectorAll("[data-budget-id]").forEach(function (inp) {
      inp.addEventListener("input", updateBudgetTotal);
    });
    updateBudgetTotal();
  }

  function renderStep3() {
    var active = getActiveDraftGoals();
    var namesJoined = active
      .map(function (g) {
        return g.name;
      })
      .join(" · ");
    document.getElementById("mt-confirm-summary").textContent =
      active.length +
      " mục tiêu: " +
      namesJoined +
      ". Việc gắn mục tiêu được tính tiến độ, việc lẻ nhiều quá sẽ bị cảnh báo bận ảo.";

    document.getElementById("mt-confirm-list").innerHTML = active
      .map(function (g) {
        return (
          '<div class="mt-confirm-item">' +
          '<div class="mt-confirm-left">' +
          '<span class="rv-goal-chip is-' +
          g.colorKey +
          '">' +
          escapeHtml(g.code) +
          "</span>" +
          '<span class="mt-confirm-name">' +
          escapeHtml(g.name) +
          "</span>" +
          "</div>" +
          '<span class="mt-confirm-mins">' +
          formatNumberVi(g.budgetMinutes) +
          " phút</span>" +
          "</div>"
        );
      })
      .join("");
  }

  function goToStep(step) {
    syncStep1ToDraft();
    var active = getActiveDraftGoals();
    if (step > 1 && active.length === 0) {
      showError("Vui lòng nhập ít nhất 1 mục tiêu trước khi tiếp tục.");
      return;
    }
    if (step === 3 && currentStep === 2) {
      var totalBudget = active.reduce(function (sum, g) {
        return sum + (Number(g.budgetMinutes) || 0);
      }, 0);
      if (totalBudget > 10080) {
        showError("Tổng quỹ vượt quá 10.080 phút trong tuần, giảm lại đã.");
        return;
      }
    }
    showError(null);
    currentStep = step;

    document.querySelectorAll(".mt-step-dot").forEach(function (dot) {
      var s = Number(dot.dataset.step);
      dot.classList.toggle("is-active", s <= currentStep);
    });

    document.getElementById("mt-step-1").hidden = currentStep !== 1;
    document.getElementById("mt-step-2").hidden = currentStep !== 2;
    document.getElementById("mt-step-3").hidden = currentStep !== 3;

    if (currentStep === 2) renderStep2();
    if (currentStep === 3) renderStep3();
  }

  document.addEventListener("DOMContentLoaded", function () {
    S.init();
    window.RVSidebar.render("chot-muc-tieu");
    loadDraftFromState();

    var params = new URLSearchParams(window.location.search);
    var qStep = Number(params.get("step"));
    if (qStep === 2 || qStep === 3) {
      goToStep(qStep);
    } else {
      goToStep(1);
    }

    document.querySelectorAll(".mt-step-dot").forEach(function (dot) {
      dot.addEventListener("click", function () {
        goToStep(Number(dot.dataset.step));
      });
    });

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

    document
      .getElementById("mt-confirm-btn")
      .addEventListener("click", function () {
        syncStep1ToDraft();
        var active = getActiveDraftGoals();
        if (active.length === 0) {
          showError("Vui lòng nhập ít nhất 1 mục tiêu.");
          goToStep(1);
          return;
        }
        S.saveGoals(draftGoals);
        window.RVToast.show("Đã chốt mục tiêu tuần!");
        window.location.href = "../2-lich/index.html";
      });

    document
      .getElementById("mt-btn-blank")
      .addEventListener("click", function () {
        S.resetToBlankWeek();
        loadDraftFromState();
        goToStep(1);
        window.RVToast.show("Đã chuyển sang tuần mới (bản trắng).");
      });

    var sampleBtn = document.getElementById("mt-btn-sample");
    if (sampleBtn) {
      sampleBtn.addEventListener("click", function () {
        S.resetToSampleW49();
        loadDraftFromState();
        goToStep(1);
        window.RVToast.show("Đã khôi phục dữ liệu mẫu W49.");
      });
    }
  });
})();
console.log("js nhan roi");
