window.RVState = {
  key: "ro-viec-state-v1",

  init: function () {
    var savedText = localStorage.getItem(window.RVState.key);
    if (!savedText) {
      var emptyState = { goals: [], tasks: [] };
      localStorage.setItem(window.RVState.key, JSON.stringify(emptyState));
    }
  },

  load: function () {
    window.RVState.init();
    var savedText = localStorage.getItem(window.RVState.key);
    return JSON.parse(savedText);
  },

  save: function (state) {
    localStorage.setItem(window.RVState.key, JSON.stringify(state));
    return state;
  },

  saveGoals: function (goals) {
    var state = window.RVState.load();
    state.goals = goals;
    window.RVState.save(state);
  },

  resetToBlankWeek: function () {
    var emptyState = { goals: [], tasks: [] };
    window.RVState.save(emptyState);
  },

  resetToSampleW49: function () {
    window.RVState.resetToBlankWeek();
  }
};

window.RVToast = {
  show: function (message) {
    console.log(message);
  }
};
