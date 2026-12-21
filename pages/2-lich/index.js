const btnDay = document.getElementById("btnDay");
const btnWeek = document.getElementById("btnWeek");
const weekView = document.getElementById("weekView");
const dayView = document.getElementById("dayView");
const weekNav = document.getElementById("weekNav");
const pageTitle = document.getElementById("pageTitle");

// 1. Bấm nút "Ngày" -> Chuyển sang Lịch ngày
btnDay.addEventListener("click", () => {
  btnDay.classList.add("active");
  btnWeek.classList.remove("active");

  weekView.hidden = true;
  weekNav.hidden = true;
  dayView.hidden = false;
  pageTitle.textContent = "Lịch ngày";
});

// 2. Bấm nút "Tuần" -> Quay lại Lịch tuần
btnWeek.addEventListener("click", () => {
  btnWeek.classList.add("active");
  btnDay.classList.remove("active");

  dayView.hidden = true;
  weekView.hidden = false;
  weekNav.hidden = false;
  pageTitle.textContent = "Lịch tuần";
});
