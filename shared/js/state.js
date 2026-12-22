window.RVState = {
  key: "ro-viec-state-v1",
  apiUrl: "http://localhost:3000/state",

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
    window.RVState.saveData(state);
    return state;
  },

  loadData: function () {
    fetch(window.RVState.apiUrl)
      .then(function (response) {
        return response.json();
      })
      .then(function (data) {
        if (data.goals && data.tasks) {
          localStorage.setItem(window.RVState.key, JSON.stringify(data));
        }
      })
      .catch(function () {
        console.log("Chua chay json-server, dang dung du lieu trong may");
      });
  },

  saveData: function (state) {
    fetch(window.RVState.apiUrl, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(state)
    }).catch(function () {
      console.log("Chua chay json-server, da luu tam trong may");
    });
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

window.RVState.loadData();
