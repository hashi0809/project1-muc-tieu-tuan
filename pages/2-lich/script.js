var btnDay = document.getElementById("btnDay");
var btnWeek = document.getElementById("btnWeek");
var weekView = document.getElementById("weekView");
var dayView = document.getElementById("dayView");
var weekNav = document.getElementById("weekNav");
var pageTitle = document.getElementById("pageTitle");

function showDayView() {
  btnDay.classList.add("active");
  btnWeek.classList.remove("active");
  weekView.hidden = true;
  weekNav.hidden = true;
  dayView.hidden = false;
  pageTitle.textContent = "Lịch ngày";
}

function showWeekView() {
  btnWeek.classList.add("active");
  btnDay.classList.remove("active");
  dayView.hidden = true;
  weekView.hidden = false;
  weekNav.hidden = false;
  pageTitle.textContent = "Lịch tuần";
}

function openAddTaskPopup() {
  window.RVModals.openTaskModal();
}

btnDay.addEventListener("click", showDayView);
btnWeek.addEventListener("click", showWeekView);

var addButtons = document.querySelectorAll(".btn-add");
for (var i = 0; i < addButtons.length; i++) {
  addButtons[i].addEventListener("click", openAddTaskPopup);
}
