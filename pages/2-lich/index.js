const btnDay = document.getElementById("btnDay");
const btnWeek = document.getElementById("btnWeek");
const weekView = document.getElementById("weekView");
const dayView = document.getElementById("dayView");
const weekNav = document.getElementById("weekNav");
const pageTitle = document.getElementById("pageTitle");


btnDay.addEventListener("click", () => {
  btnDay.classList.add("active");
  btnWeek.classList.remove("active");

  weekView.hidden = true;
  weekNav.hidden = true;
  dayView.hidden = false;
  pageTitle.textContent = "Lịch ngày";
});


btnWeek.addEventListener("click", () => {
  btnWeek.classList.add("active");
  btnDay.classList.remove("active");

  dayView.hidden = true;
  weekView.hidden = false;
  weekNav.hidden = false;
  pageTitle.textContent = "Lịch tuần";
});
document.addEventListener("DOMContentLoaded", () => {
  if (window.RVState) window.RVState.init();
  if (window.RVSidebar) window.RVSidebar.render("lich");
});