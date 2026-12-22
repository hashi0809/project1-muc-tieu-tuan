(function (global) {
  "use strict";

  var ROUTES = {
    lich: "../2-lich/index.html",
    "to-do-list": "../3-to-do-list/index.html",
    "focus-time": "../4-focus-time/index.html",
    "thong-ke": "../5-thong-ke/index.html",
    "chot-muc-tieu": "../1-chot-muc-tieu/index.html",
  };

  var INDEX_TO_KEY = [
    "lich",
    "to-do-list",
    "focus-time",
    "thong-ke",
    "chot-muc-tieu",
  ];

  var ID_TO_KEY = {
    calendar: "lich",
    dashboard: "to-do-list",
    target: "focus-time",
    statistics: "thong-ke",
    flag: "chot-muc-tieu",
  };

  var LABEL_TO_KEY = {
    "lịch": "lich",
    "lịch tuần": "lich",
    "to-do list": "to-do-list",
    "tổng quan": "to-do-list",
    "focus time": "focus-time",
    "thống kê": "thong-ke",
    "mục tiêu": "chot-muc-tieu",
    "ưu tiên": "chot-muc-tieu",
  };

  function detectActiveKey() {
    var path = String(window.location.pathname || "").toLowerCase();
    if (path.indexOf("4-focus-time") !== -1) return "focus-time";
    if (path.indexOf("5-thong-ke") !== -1) return "thong-ke";
    if (path.indexOf("3-to-do-list") !== -1) return "to-do-list";
    if (path.indexOf("2-lich") !== -1) return "lich";
    if (path.indexOf("1-chot-muc-tieu") !== -1) return "chot-muc-tieu";
    return "";
  }

  function bindNavigation(activeKey) {
    var resolvedActive = activeKey || detectActiveKey();
    var buttons = document.querySelectorAll(
      ".sidebar .nav-btn, .sidebar .sidebar-menu button"
    );
    if (!buttons.length) return;

    buttons.forEach(function (btn, idx) {
      var key = btn.dataset.nav || ID_TO_KEY[btn.id];
      if (!key) {
        var labelEl = btn.querySelector(".rv-nav-label");
        var labelText = labelEl ? labelEl.textContent.trim().toLowerCase() : "";
        key = INDEX_TO_KEY[idx] || LABEL_TO_KEY[labelText] || "";
      }

      if (resolvedActive && key) {
        if (btn.classList.contains("nav-btn")) {
          btn.classList.toggle("active", key === resolvedActive);
        }
        if (key === resolvedActive) {
          btn.setAttribute("aria-current", "page");
        } else {
          btn.removeAttribute("aria-current");
        }
      }

      if (btn.dataset.rvNavBound) return;
      btn.dataset.rvNavBound = "1";

      btn.addEventListener("click", function () {
        if (!key || key === resolvedActive) return;
        var target = ROUTES[key];
        if (target) {
          window.location.href = target;
        }
      });
    });
  }

  global.RVSidebar = {
    render: function (activeKey) {
      bindNavigation(activeKey);
    },
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () {
      bindNavigation();
    });
  } else {
    bindNavigation();
  }
})(window);
