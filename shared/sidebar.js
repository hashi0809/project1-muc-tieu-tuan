(function (global) {
  "use strict";

  var ROUTES = {
    lich: "../2-lich/index.html",
    "to-do-list": null,
    "focus-time": "../4-focus-time/index.html",
    "thong-ke": "../5-thong-ke/index.html",
    "chot-muc-tieu": "../1-chot-muc-tieu/index.html",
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

  function bindNavigation(activeKey) {
    var buttons = document.querySelectorAll(".sidebar .nav-btn");
    if (!buttons.length) return;

    buttons.forEach(function (btn) {
      var key = btn.dataset.nav;
      if (!key) {
        var labelEl = btn.querySelector(".rv-nav-label");
        var labelText = labelEl ? labelEl.textContent.trim().toLowerCase() : "";
        key = LABEL_TO_KEY[labelText] || "";
      }

      if (activeKey && key) {
        btn.classList.toggle("active", key === activeKey);
        if (key === activeKey) {
          btn.setAttribute("aria-current", "page");
        } else {
          btn.removeAttribute("aria-current");
        }
      }

      if (btn.dataset.rvNavBound) return;
      btn.dataset.rvNavBound = "1";

      btn.addEventListener("click", function () {
        if (!key || key === activeKey) return;
        var target = ROUTES[key];
        if (target) {
          window.location.href = target;
        } else if (global.RVToast) {
          global.RVToast.show("Trang To-do list đang được đồng đội hoàn thiện.");
        }
      });
    });
  }

  global.RVSidebar = {
    render: function (activeKey) {
      bindNavigation(activeKey);
    },
  };
})(window);
