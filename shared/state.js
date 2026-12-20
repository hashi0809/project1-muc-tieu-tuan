window.RVState = {
  key: "ro-viec-state-v1",
  init: function () {
    if (!localStorage.getItem(this.key)) {
      localStorage.setItem(this.key, JSON.stringify({ goals: [], tasks: [] }));
    }
  },
  load: function () {
    this.init();
    return JSON.parse(localStorage.getItem(this.key));
  },
  saveGoals: function (goals) {
    var state = this.load();
    state.goals = goals;
    localStorage.setItem(this.key, JSON.stringify(state));
  },
  resetToBlankWeek: function () {
    localStorage.setItem(this.key, JSON.stringify({ goals: [], tasks: [] }));
  },
  resetToSampleW49: function () {
    this.resetToBlankWeek();
  },
};
window.RVToast = {
  show: function (message) {
    console.log(message);
  },
};
