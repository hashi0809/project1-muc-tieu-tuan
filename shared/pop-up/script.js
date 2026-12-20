(function (global) {
  'use strict';

  if (!global.RVState) {
    global.RVState = {
      key: 'ro-viec-state-v1',
      load: function () {
        try { return JSON.parse(localStorage.getItem(this.key)) || { goals: [], tasks: [] }; }
        catch (e) { return { goals: [], tasks: [] }; }
      }
    };
  }
  if (!global.RVToast) {
    global.RVToast = { show: function (message) { console.log(message); } };
  }
  (function () {
    var S = global.RVState;
    var rawLoad = S.load.bind(S);
    function todayStr() {
      var d = new Date();
      return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    }
    function save(state) { localStorage.setItem(S.key || 'ro-viec-state-v1', JSON.stringify(state)); return state; }
    S.load = function () {
      var state = rawLoad() || {};
      if (!Array.isArray(state.goals)) state.goals = [];
      if (!Array.isArray(state.tasks)) state.tasks = [];
      if (!Array.isArray(state.groups) || !state.groups.length) state.groups = ['Học tập', 'Công việc', 'Cá nhân'];
      if (!Array.isArray(state.importanceLevels) || !state.importanceLevels.length) state.importanceLevels = ['Cao', 'Rất cao', 'Vừa', 'Thấp'];
      if (!state.todayDate) state.todayDate = todayStr();
      if (!state.selectedDate) state.selectedDate = state.todayDate;
      if (!state.swapCountByWeek) state.swapCountByWeek = {};
      return state;
    };
    if (S.DO_NOW_DAILY_LIMIT == null) S.DO_NOW_DAILY_LIMIT = 3;
    if (S.MAX_WEEKLY_SWAPS == null) S.MAX_WEEKLY_SWAPS = 2;
    if (!S.getQuadrant) S.getQuadrant = function (t) {
      if (t.important && t.urgent) return 'lam-ngay';
      if (t.important) return 'len-lich';
      if (t.urgent) return 'nho-nguoi-khac';
      return 'loai-bo';
    };
    if (!S.getQuadrantLabel) S.getQuadrantLabel = function (q) {
      return { 'lam-ngay': 'Làm ngay', 'len-lich': 'Lên lịch', 'nho-nguoi-khac': 'Nhờ người khác', 'loai-bo': 'Loại bỏ' }[q] || q;
    };
    if (!S.saveDraftTask) S.saveDraftTask = function (draft) { localStorage.setItem('ro-viec-draft-task-v1', JSON.stringify(draft || {})); };
    if (!S.loadDraftTask) S.loadDraftTask = function () {
      try { return JSON.parse(localStorage.getItem('ro-viec-draft-task-v1')); } catch (e) { return null; }
    };
    if (!S.clearDraftTask) S.clearDraftTask = function () { localStorage.removeItem('ro-viec-draft-task-v1'); };
    if (!S.getGoalById) S.getGoalById = function (state, id) { return (state.goals || []).find(function (g) { return g.id === id; }) || null; };
    if (!S.getGoalColorKey) S.getGoalColorKey = function (state, id) { var g = S.getGoalById(state, id); return g ? (g.colorKey || g.id) : 'le'; };
    if (!S.getGoalBadgeText) S.getGoalBadgeText = function (state, id) { var g = S.getGoalById(state, id); return g ? (g.code || 'MT') : 'Lẻ'; };
    if (!S.formatDDMMYYYY) S.formatDDMMYYYY = function (ds) { var p = String(ds || '').split('-'); return p.length === 3 ? p[2] + '/' + p[1] + '/' + p[0] : ds; };
    if (!S.formatFullDateVi) S.formatFullDateVi = function (ds) {
      var names = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
      var d = new Date(ds + 'T00:00:00');
      return isNaN(d) ? ds : names[d.getDay()] + ' ' + S.formatDDMMYYYY(ds);
    };
    if (!S.getDayStats) S.getDayStats = function (state, ds) {
      var tasks = (state.tasks || []).filter(function (t) { return t.date === ds; });
      var total = tasks.reduce(function (sum, t) { return sum + (Number(t.minutes) || 0); }, 0);
      return { date: ds, tasks: tasks, count: tasks.length, doneCount: tasks.filter(function (t) { return t.done; }).length, totalMinutes: total, overload: total > 240, overloadBy: Math.max(0, total - 240) };
    };
    if (!S.getDoNowTasksOnDate) S.getDoNowTasksOnDate = function (state, ds, excludeId) {
      return (state.tasks || []).filter(function (t) { return t.date === ds && t.id !== excludeId && S.getQuadrant(t) === 'lam-ngay' && !t.done; });
    };
    if (!S.getSwapCountForDate) S.getSwapCountForDate = function (state, ds) {
      var d = new Date(ds + 'T00:00:00'); d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
      var key = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
      return (state.swapCountByWeek && state.swapCountByWeek[key]) || 0;
    };
    if (!S.createGoalInline) S.createGoalInline = function (name) {
      var trimmed = String(name || '').trim(); if (!trimmed) return null;
      var state = S.load();
      var found = state.goals.find(function (g) { return (g.name || '').trim().toLowerCase() === trimmed.toLowerCase(); });
      if (found) return found;
      var slot = state.goals.find(function (g) { return !(g.name || '').trim(); });
      if (!slot) {
        if (state.goals.length >= 3) return null;
        var idx = state.goals.length + 1;
        slot = { id: 'mt' + idx, code: 'MT' + idx, name: '', budgetMinutes: 250, colorKey: 'mt' + idx };
        state.goals.push(slot);
      }
      slot.name = trimmed; if (!slot.budgetMinutes) slot.budgetMinutes = 250;
      save(state); return slot;
    };
    if (!S.addOrUpdateTask) S.addOrUpdateTask = function (payload, swapId) {
      var state = S.load();
      if (payload.group && state.groups.indexOf(payload.group) === -1) state.groups.push(payload.group);
      if (payload.importanceLabel && state.importanceLevels.indexOf(payload.importanceLabel) === -1) state.importanceLevels.push(payload.importanceLabel);
      if (swapId) {
        var d = new Date(payload.date + 'T00:00:00'); d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
        var key = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
        state.swapCountByWeek[key] = (state.swapCountByWeek[key] || 0) + 1;
        state.tasks.forEach(function (t) { if (t.id === swapId) t.urgent = false; });
      }
      var task = Object.assign({}, payload, { minutes: Number(payload.minutes) || 30 });
      var i = state.tasks.findIndex(function (t) { return t.id === task.id; });
      if (i >= 0) state.tasks[i] = Object.assign({}, state.tasks[i], task);
      else { task.id = task.id || 'task-' + Date.now(); task.done = !!task.done; state.tasks.push(task); }
      save(state); return state;
    };
    if (!S.toggleTaskDone) S.toggleTaskDone = function (id) {
      var state = S.load();
      state.tasks.forEach(function (t) { if (t.id === id) t.done = !t.done; });
      return save(state);
    };
    if (!S.deleteTask) S.deleteTask = function (id) {
      var state = S.load();
      state.tasks = state.tasks.filter(function (t) { return t.id !== id; });
      return save(state);
    };
  })();


  var modalRootId = 'rv-modals-root';
  var activeBackdrop = null;
  var currentFormMode = 'create'; // 'create' | 'edit'
  var currentEditTaskId = null;
  var pendingTaskPayload = null;
  var selectedSwapTaskId = null;
  var currentDetailTaskId = null;
  var currentDayPopupDate = null;

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function ensureRoot() {
    var root = document.getElementById(modalRootId);
    if (!root) {
      root = document.createElement('div');
      root.id = modalRootId;
      document.body.appendChild(root);
    }
    if (!root.dataset.initialized) {
      root.dataset.initialized = '1';
      root.innerHTML = buildModalMarkup();
      bindEvents(root);
    }
    return root;
  }

  function buildModalMarkup() {
    return (
      /* 1. Task Form Modal (Thêm việc / Sửa việc) */
      '<div class="rv-modal-backdrop" id="rv-task-modal-backdrop" hidden>' +
        '<div class="rv-modal" role="dialog" aria-modal="true" aria-labelledby="rv-task-modal-title">' +
          '<div class="rv-modal-header">' +
            '<h2 class="rv-modal-title" id="rv-task-modal-title">Thêm việc</h2>' +
            '<button type="button" class="rv-modal-close" id="rv-task-modal-close" aria-label="Đóng">×</button>' +
          '</div>' +
          '<div class="rv-modal-body" id="rv-task-form-view">' +
            '<div class="rv-form-error" id="rv-task-form-error" hidden></div>' +
            '<div class="rv-field">' +
              '<label class="rv-label" for="rv-input-name">Tên việc</label>' +
              '<input class="rv-input" id="rv-input-name" type="text" placeholder="Ví dụ: Làm bài tập Xác suất" maxlength="120">' +
            '</div>' +
            '<div class="rv-field">' +
              '<label class="rv-label" for="rv-input-group">Nhóm việc</label>' +
              '<input class="rv-input" id="rv-input-group" type="text" list="rv-group-datalist" placeholder="Chọn hoặc gõ nhóm việc mới">' +
              '<datalist id="rv-group-datalist"></datalist>' +
            '</div>' +
            '<div class="rv-field">' +
              '<label class="rv-label" for="rv-select-goal">Mục tiêu (tùy chọn)</label>' +
              '<select class="rv-select" id="rv-select-goal"></select>' +
              '<div class="rv-inline-create" id="rv-goal-inline-wrap" hidden>' +
                '<input class="rv-input" id="rv-input-new-goal" type="text" placeholder="Nhập tên mục tiêu mới...">' +
                '<button type="button" class="rv-btn-secondary" id="rv-btn-create-goal">Tạo</button>' +
              '</div>' +
            '</div>' +
            '<div class="rv-field-row">' +
              '<div>' +
                '<span class="rv-label">Quan trọng?</span>' +
                '<div class="rv-toggle-pair">' +
                  '<button type="button" class="rv-toggle-btn is-active" data-toggle="important" data-val="true">Có</button>' +
                  '<button type="button" class="rv-toggle-btn" data-toggle="important" data-val="false">Không</button>' +
                '</div>' +
              '</div>' +
              '<div>' +
                '<span class="rv-label">Gấp?</span>' +
                '<div class="rv-toggle-pair">' +
                  '<button type="button" class="rv-toggle-btn is-active" data-toggle="urgent" data-val="true">Có</button>' +
                  '<button type="button" class="rv-toggle-btn" data-toggle="urgent" data-val="false">Không</button>' +
                '</div>' +
              '</div>' +
            '</div>' +
            '<div class="rv-field-row">' +
              '<div>' +
                '<label class="rv-label" for="rv-input-importance">Mức quan trọng</label>' +
                '<input class="rv-input" id="rv-input-importance" type="text" list="rv-importance-datalist" placeholder="Ví dụ: Cao, Rất cao">' +
                '<datalist id="rv-importance-datalist"></datalist>' +
              '</div>' +
              '<div>' +
                '<label class="rv-label" for="rv-input-minutes">Thời gian (phút)</label>' +
                '<input class="rv-input" id="rv-input-minutes" type="number" min="1" max="720" value="30">' +
              '</div>' +
            '</div>' +
            '<div class="rv-quadrant-preview">Phân loại: <span id="rv-quadrant-preview-text">Làm ngay</span></div>' +
            '<div class="rv-field">' +
              '<label class="rv-label" for="rv-input-datetime">Ngày và giờ làm</label>' +
              '<input class="rv-input" id="rv-input-datetime" type="datetime-local">' +
            '</div>' +
            '<div class="rv-field">' +
              '<label class="rv-label" for="rv-input-notes">Ghi chú (tùy chọn)</label>' +
              '<input class="rv-input" id="rv-input-notes" type="text" placeholder="Ghi chú thêm cho việc này">' +
            '</div>' +
          '</div>' +
          '<div class="rv-modal-body" id="rv-task-swap-view" hidden>' +
            '<p class="rv-swap-desc" id="rv-swap-desc">Chọn một việc trong Làm ngay để chuyển xuống Lên lịch, nhường chỗ cho việc mới.</p>' +
            '<div class="rv-form-error" id="rv-swap-error" hidden></div>' +
            '<div class="rv-swap-list" id="rv-swap-list"></div>' +
          '</div>' +
          '<div class="rv-modal-footer" id="rv-task-form-footer">' +
            '<button type="button" class="rv-btn-secondary" id="rv-task-cancel">Hủy</button>' +
            '<button type="button" class="rv-btn-primary" id="rv-task-save">Lưu việc</button>' +
          '</div>' +
          '<div class="rv-modal-footer" id="rv-task-swap-footer" hidden>' +
            '<button type="button" class="rv-btn-secondary" id="rv-swap-cancel">Hủy</button>' +
            '<button type="button" class="rv-btn-primary" id="rv-swap-confirm">Hoán đổi</button>' +
          '</div>' +
        '</div>' +
      '</div>' +

      /* 2. Task Detail Modal (Chi tiết việc) */
      '<div class="rv-modal-backdrop" id="rv-detail-modal-backdrop" hidden>' +
        '<div class="rv-modal" role="dialog" aria-modal="true" aria-labelledby="rv-detail-title">' +
          '<div class="rv-modal-header">' +
            '<h2 class="rv-modal-title" id="rv-detail-title">Chi tiết việc</h2>' +
            '<button type="button" class="rv-modal-close" id="rv-detail-close" aria-label="Đóng">×</button>' +
          '</div>' +
          '<div class="rv-modal-body">' +
            '<div class="rv-detail-list" id="rv-detail-rows"></div>' +
          '</div>' +
          '<div class="rv-modal-footer is-split">' +
            '<button type="button" class="rv-btn-danger-outline" id="rv-detail-delete">Xóa</button>' +
            '<div style="display:flex;gap:12px;">' +
              '<button type="button" class="rv-btn-soft" id="rv-detail-edit">Sửa</button>' +
              '<button type="button" class="rv-btn-primary" id="rv-detail-toggle-done">Hoàn thành</button>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>' +

      /* 3. Month Day Popup Modal (Popup trong tháng) */
      '<div class="rv-modal-backdrop" id="rv-day-modal-backdrop" hidden>' +
        '<div class="rv-modal" role="dialog" aria-modal="true" aria-labelledby="rv-day-popup-title">' +
          '<div class="rv-modal-header">' +
            '<h2 class="rv-modal-title" id="rv-day-popup-title">Ngày</h2>' +
            '<button type="button" class="rv-modal-close" id="rv-day-popup-close" aria-label="Đóng">×</button>' +
          '</div>' +
          '<div class="rv-modal-body">' +
            '<p class="rv-day-popup-sub" id="rv-day-popup-sub"></p>' +
            '<div class="rv-day-popup-list" id="rv-day-popup-list"></div>' +
          '</div>' +
          '<div class="rv-modal-footer">' +
            '<button type="button" class="rv-btn-secondary" id="rv-day-popup-dong">Đóng</button>' +
            '<button type="button" class="rv-btn-primary" id="rv-day-popup-add">+ Thêm việc</button>' +
          '</div>' +
        '</div>' +
      '</div>'
    );
  }

  function dispatchDataChanged() {
    window.dispatchEvent(new CustomEvent('rv:data-changed'));
  }

  function populateDropdowns(state) {
    var groupList = document.getElementById('rv-group-datalist');
    groupList.innerHTML = (state.groups || []).map(function (g) {
      return '<option value="' + escapeHtml(g) + '"></option>';
    }).join('');

    var impList = document.getElementById('rv-importance-datalist');
    impList.innerHTML = (state.importanceLevels || ['Cao', 'Rất cao', 'Vừa', 'Thấp']).map(function (lvl) {
      return '<option value="' + escapeHtml(lvl) + '"></option>';
    }).join('');

    var goalSelect = document.getElementById('rv-select-goal');
    var activeGoals = (state.goals || []).filter(function (g) {
      return g && g.name && g.name.trim().length > 0;
    });
    var optionsHtml = activeGoals.map(function (g) {
      return '<option value="' + escapeHtml(g.id) + '">' + escapeHtml(g.code + ' — ' + g.name) + '</option>';
    }).join('');
    optionsHtml += '<option value="">Không gắn mục tiêu (Việc lẻ)</option>';
    if (activeGoals.length < 3) {
      optionsHtml += '<option value="__new__">+ Gõ tạo mục tiêu mới...</option>';
    }
    goalSelect.innerHTML = optionsHtml;
  }

  function readFormState() {
    var impBtn = document.querySelector('#rv-task-modal-backdrop [data-toggle="important"].is-active');
    var urgBtn = document.querySelector('#rv-task-modal-backdrop [data-toggle="urgent"].is-active');
    return {
      name: document.getElementById('rv-input-name').value,
      group: document.getElementById('rv-input-group').value,
      goalId: document.getElementById('rv-select-goal').value,
      important: impBtn ? impBtn.dataset.val === 'true' : true,
      urgent: urgBtn ? urgBtn.dataset.val === 'true' : true,
      importanceLabel: document.getElementById('rv-input-importance').value,
      minutes: document.getElementById('rv-input-minutes').value,
      date: (document.getElementById('rv-input-datetime').value || '').split('T')[0] || '',
      time: (document.getElementById('rv-input-datetime').value || '').split('T')[1] || '09:00',
      notes: document.getElementById('rv-input-notes').value
    };
  }

  function applyToggleUI(important, urgent) {
    document.querySelectorAll('#rv-task-modal-backdrop [data-toggle="important"]').forEach(function (btn) {
      btn.classList.toggle('is-active', btn.dataset.val === String(important));
    });
    document.querySelectorAll('#rv-task-modal-backdrop [data-toggle="urgent"]').forEach(function (btn) {
      btn.classList.toggle('is-active', btn.dataset.val === String(urgent));
    });
    var quadrant = window.RVState.getQuadrant({ important: important, urgent: urgent });
    document.getElementById('rv-quadrant-preview-text').textContent = window.RVState.getQuadrantLabel(quadrant);
  }

  function persistDraftIfCreate() {
    if (currentFormMode === 'create') {
      window.RVState.saveDraftTask(readFormState());
    }
  }

  function showFormView() {
    document.getElementById('rv-task-modal-title').textContent = currentFormMode === 'edit' ? 'Sửa việc' : 'Thêm việc';
    document.getElementById('rv-task-form-view').hidden = false;
    document.getElementById('rv-task-form-footer').hidden = false;
    document.getElementById('rv-task-swap-view').hidden = true;
    document.getElementById('rv-task-swap-footer').hidden = true;
    document.getElementById('rv-task-form-error').hidden = true;
  }

  function showSwapView(doNowTasks, dateStr) {
    var state = window.RVState.load();
    var swapsUsed = window.RVState.getSwapCountForDate(state, dateStr);
    var swapsLeft = Math.max(0, window.RVState.MAX_WEEKLY_SWAPS - swapsUsed);

    document.getElementById('rv-task-modal-title').textContent = 'Làm ngay đang đầy';
    document.getElementById('rv-task-form-view').hidden = true;
    document.getElementById('rv-task-form-footer').hidden = true;
    document.getElementById('rv-task-swap-view').hidden = false;
    document.getElementById('rv-task-swap-footer').hidden = false;

    var errEl = document.getElementById('rv-swap-error');
    var descEl = document.getElementById('rv-swap-desc');
    var confirmBtn = document.getElementById('rv-swap-confirm');

    if (swapsLeft <= 0) {
      descEl.textContent = 'Ngày ' + window.RVState.formatDDMMYYYY(dateStr) + ' đã đủ 3/3 việc Làm ngay và bạn đã dùng hết 2/2 lượt hoán đổi trong tuần.';
      errEl.textContent = 'Hãy quay lại đổi sang "Lên lịch" hoặc chọn ngày khác.';
      errEl.hidden = false;
      confirmBtn.disabled = true;
    } else {
      descEl.textContent = 'Chọn một việc trong Làm ngay để chuyển xuống Lên lịch, nhường chỗ cho việc mới. (Còn ' + swapsLeft + '/' + window.RVState.MAX_WEEKLY_SWAPS + ' lượt hoán đổi tuần này)';
      errEl.hidden = true;
      confirmBtn.disabled = false;
    }

    selectedSwapTaskId = doNowTasks.length > 0 ? doNowTasks[0].id : null;
    renderSwapList(doNowTasks);
  }

  function renderSwapList(doNowTasks) {
    var listEl = document.getElementById('rv-swap-list');
    listEl.innerHTML = doNowTasks.map(function (t) {
      var selected = t.id === selectedSwapTaskId;
      return (
        '<button type="button" class="rv-swap-option' + (selected ? ' is-selected' : '') + '" data-swap-id="' + escapeHtml(t.id) + '">' +
          '<span class="rv-swap-radio">' + (selected ? '✓' : '') + '</span>' +
          '<span class="rv-swap-title">' + escapeHtml(t.name) + '</span>' +
          '<span class="rv-swap-meta">' + escapeHtml(t.minutes + ' phút') + '</span>' +
        '</button>'
      );
    }).join('');

    listEl.querySelectorAll('[data-swap-id]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        selectedSwapTaskId = btn.dataset.swapId;
        renderSwapList(doNowTasks);
      });
    });
  }

  function closeBackdrop(backdrop) {
    if (!backdrop) return;
    if (backdrop.id === 'rv-task-modal-backdrop') {
      persistDraftIfCreate();
    }
    backdrop.hidden = true;
    if (activeBackdrop === backdrop) {
      activeBackdrop = null;
    }
  }

  function openBackdrop(backdrop) {
    if (activeBackdrop && activeBackdrop !== backdrop) {
      closeBackdrop(activeBackdrop);
    }
    backdrop.hidden = false;
    activeBackdrop = backdrop;
  }

  function openTaskModal(opts) {
    ensureRoot();
    var state = window.RVState.load();
    populateDropdowns(state);

    var options = opts || {};
    currentFormMode = options.task ? 'edit' : 'create';
    currentEditTaskId = options.task ? options.task.id : null;
    pendingTaskPayload = null;

    var draft = currentFormMode === 'create' ? window.RVState.loadDraftTask() : null;
    var source = options.task || draft || {};

    document.getElementById('rv-input-name').value = source.name || '';
    document.getElementById('rv-input-group').value = source.group || (state.groups[0] || 'Học tập');

    var defaultGoalId = '';
    if (options.task) {
      defaultGoalId = options.task.goalId || '';
    } else if (draft && draft.goalId !== undefined) {
      defaultGoalId = draft.goalId;
    } else {
      var firstGoal = state.goals.find(function (g) { return g && g.name && g.name.trim(); });
      defaultGoalId = firstGoal ? firstGoal.id : '';
    }
    document.getElementById('rv-select-goal').value = defaultGoalId;
    document.getElementById('rv-goal-inline-wrap').hidden = true;

    var imp = source.important !== undefined ? !!source.important : true;
    var urg = source.urgent !== undefined ? !!source.urgent : true;
    applyToggleUI(imp, urg);

    document.getElementById('rv-input-importance').value = source.importanceLabel || (imp ? 'Cao' : 'Thấp');
    document.getElementById('rv-input-minutes').value = source.minutes || 30;
    document.getElementById('rv-input-datetime').value =
      (options.date || source.date || state.selectedDate || state.todayDate) + 'T' + (source.time || '09:00');
    document.getElementById('rv-input-notes').value = source.notes || '';

    showFormView();
    openBackdrop(document.getElementById('rv-task-modal-backdrop'));
    setTimeout(function () {
      document.getElementById('rv-input-name').focus();
    }, 30);
  }

  function openTaskDetailModal(taskId) {
    ensureRoot();
    var state = window.RVState.load();
    var task = state.tasks.find(function (t) { return t.id === taskId; });
    if (!task) return;

    currentDetailTaskId = taskId;
    var goal = window.RVState.getGoalById(state, task.goalId);
    var goalText = goal ? (goal.code + ' — ' + goal.name) : 'Không gắn mục tiêu (Việc lẻ)';
    var quadrantLabel = window.RVState.getQuadrantLabel(window.RVState.getQuadrant(task));
    var timeLabel = task.minutes + ' phút';
    if (task.estimateMinutes && Number(task.estimateMinutes) !== Number(task.minutes)) {
      timeLabel += ' (ước lượng ' + task.estimateMinutes + ' phút)';
    }

    document.getElementById('rv-detail-title').textContent = task.name;

    var rows = [
      { k: 'Mục tiêu', v: goalText },
      { k: 'Nhóm việc', v: task.group || 'Chung' },
      { k: 'Ngày làm', v: window.RVState.formatFullDateVi(task.date) + (task.time ? ' · ' + task.time : '') },
      { k: 'Thời gian', v: timeLabel },
      { k: 'Mức quan trọng', v: task.importanceLabel || (task.important ? 'Cao' : 'Thấp') },
      { k: 'Phân loại', v: quadrantLabel },
      { k: 'Trạng thái', v: task.done ? 'Đã xong' : 'Chưa xong' }
    ];
    if (task.notes) {
      rows.push({ k: 'Ghi chú', v: task.notes });
    }

    document.getElementById('rv-detail-rows').innerHTML = rows.map(function (r) {
      return (
        '<div class="rv-detail-row">' +
          '<div class="rv-detail-key">' + escapeHtml(r.k) + '</div>' +
          '<div class="rv-detail-val">' + escapeHtml(r.v) + '</div>' +
        '</div>'
      );
    }).join('');

    var toggleBtn = document.getElementById('rv-detail-toggle-done');
    toggleBtn.textContent = task.done ? 'Đánh dấu chưa xong' : 'Hoàn thành';

    openBackdrop(document.getElementById('rv-detail-modal-backdrop'));
  }

  function renderDayPopupBody(dateStr) {
    var state = window.RVState.load();
    var dayStat = window.RVState.getDayStats(state, dateStr);
    document.getElementById('rv-day-popup-title').textContent = window.RVState.formatFullDateVi(dateStr);

    var subEl = document.getElementById('rv-day-popup-sub');
    var overloadPart = dayStat.overload ? ' · <span class="is-overload">Quá tải</span>' : '';
    subEl.innerHTML = dayStat.count + ' việc · ' + dayStat.totalMinutes + ' phút' + overloadPart + ' · Đã xong ' + dayStat.doneCount + '/' + dayStat.count;

    var listEl = document.getElementById('rv-day-popup-list');
    if (dayStat.tasks.length === 0) {
      listEl.innerHTML = '<div class="rv-empty-box">Chưa có việc nào trong ngày này. Bấm "+ Thêm việc" để lên lịch.</div>';
      return;
    }

    listEl.innerHTML = dayStat.tasks.map(function (t) {
      var colorKey = window.RVState.getGoalColorKey(state, t.goalId);
      var badgeText = window.RVState.getGoalBadgeText(state, t.goalId);
      var quadrantLabel = window.RVState.getQuadrantLabel(window.RVState.getQuadrant(t));
      var impText = t.importanceLabel || (t.important ? 'Cao' : 'Thấp');
      var statusText = t.done ? 'Đã xong' : 'Chưa xong';
      return (
        '<div class="rv-day-popup-item" data-popup-task-id="' + escapeHtml(t.id) + '">' +
          '<span class="rv-day-popup-bar is-' + colorKey + '"></span>' +
          '<button type="button" class="rv-check-circle' + (t.done ? ' is-checked' : '') + '" data-popup-toggle="' + escapeHtml(t.id) + '" aria-label="Đánh dấu xong">' + (t.done ? '✓' : '') + '</button>' +
          '<span class="rv-day-popup-dur">' + escapeHtml(t.minutes + ' phút') + '</span>' +
          '<div class="rv-day-popup-info">' +
            '<div class="rv-day-popup-name' + (t.done ? ' is-done' : '') + '">' + escapeHtml(t.name) + '</div>' +
            '<div class="rv-day-popup-meta">' +
              '<span class="rv-goal-chip is-' + colorKey + '">' + escapeHtml(badgeText) + '</span>' +
              '<span>' + escapeHtml((t.group || 'Chung') + ' · ' + quadrantLabel + ' · Ưu tiên ' + impText + ' · ' + statusText) + '</span>' +
            '</div>' +
          '</div>' +
        '</div>'
      );
    }).join('');

    listEl.querySelectorAll('[data-popup-toggle]').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        window.RVState.toggleTaskDone(btn.dataset.popupToggle);
        renderDayPopupBody(dateStr);
        dispatchDataChanged();
      });
    });

    listEl.querySelectorAll('[data-popup-task-id]').forEach(function (row) {
      row.addEventListener('click', function () {
        openTaskDetailModal(row.dataset.popupTaskId);
      });
    });
  }

  function openDayPopupModal(dateStr) {
    ensureRoot();
    currentDayPopupDate = dateStr;
    renderDayPopupBody(dateStr);
    openBackdrop(document.getElementById('rv-day-modal-backdrop'));
  }

  function bindEvents(root) {
    var taskBackdrop = document.getElementById('rv-task-modal-backdrop');
    var detailBackdrop = document.getElementById('rv-detail-modal-backdrop');
    var dayBackdrop = document.getElementById('rv-day-modal-backdrop');

    // Toggle important / urgent buttons
    root.querySelectorAll('[data-toggle]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var group = btn.dataset.toggle;
        root.querySelectorAll('[data-toggle="' + group + '"]').forEach(function (sib) {
          sib.classList.toggle('is-active', sib === btn);
        });
        var cur = readFormState();
        applyToggleUI(cur.important, cur.urgent);
        if (!document.getElementById('rv-input-importance').dataset.edited) {
          document.getElementById('rv-input-importance').value = cur.important ? 'Cao' : 'Thấp';
        }
      });
    });

    document.getElementById('rv-input-importance').addEventListener('input', function () {
      this.dataset.edited = '1';
    });

    // Inline create goal
    var goalSelect = document.getElementById('rv-select-goal');
    var inlineWrap = document.getElementById('rv-goal-inline-wrap');
    goalSelect.addEventListener('change', function () {
      if (goalSelect.value === '__new__') {
        inlineWrap.hidden = false;
        document.getElementById('rv-input-new-goal').focus();
      } else {
        inlineWrap.hidden = true;
      }
    });

    document.getElementById('rv-btn-create-goal').addEventListener('click', function () {
      var input = document.getElementById('rv-input-new-goal');
      var created = window.RVState.createGoalInline(input.value);
      if (!created) {
        window.RVToast.show('Đã đạt tối đa 3 mục tiêu trong tuần.');
        return;
      }
      input.value = '';
      inlineWrap.hidden = true;
      populateDropdowns(window.RVState.load());
      goalSelect.value = created.id;
      window.RVToast.show('Đã tạo mục tiêu ' + created.code);
      dispatchDataChanged();
    });

    // Close handlers for Task Modal
    document.getElementById('rv-task-modal-close').addEventListener('click', function () {
      closeBackdrop(taskBackdrop);
    });
    document.getElementById('rv-task-cancel').addEventListener('click', function () {
      closeBackdrop(taskBackdrop);
    });
    document.getElementById('rv-swap-cancel').addEventListener('click', function () {
      showFormView();
    });

    // Save Task
    document.getElementById('rv-task-save').addEventListener('click', function () {
      var form = readFormState();
      var errEl = document.getElementById('rv-task-form-error');
      var trimmedName = (form.name || '').trim();
      var mins = Number(form.minutes);

      if (!trimmedName) {
        errEl.textContent = 'Vui lòng nhập tên việc.';
        errEl.hidden = false;
        return;
      }
      if (!form.date) {
        errEl.textContent = 'Vui lòng chọn ngày làm việc.';
        errEl.hidden = false;
        return;
      }
      if (!mins || mins < 1) {
        errEl.textContent = 'Thời gian thực hiện phải lớn hơn 0 phút.';
        errEl.hidden = false;
        return;
      }
      errEl.hidden = true;

      var resolvedGoalId = form.goalId === '__new__' ? '' : form.goalId;
      var payload = {
        id: currentEditTaskId || undefined,
        name: trimmedName,
        group: (form.group || '').trim() || 'Chung',
        goalId: resolvedGoalId || null,
        important: form.important,
        urgent: form.urgent,
        importanceLabel: (form.importanceLabel || '').trim() || (form.important ? 'Cao' : 'Thấp'),
        minutes: Math.round(mins),
        date: form.date,
        time: form.time || '09:00',
        notes: (form.notes || '').trim()
      };

      var targetQuadrant = window.RVState.getQuadrant(payload);
      if (targetQuadrant === 'lam-ngay') {
        var state = window.RVState.load();
        var existingDoNow = window.RVState.getDoNowTasksOnDate(state, payload.date, payload.id);
        if (existingDoNow.length >= window.RVState.DO_NOW_DAILY_LIMIT) {
          pendingTaskPayload = payload;
          showSwapView(existingDoNow, payload.date);
          return;
        }
      }

      window.RVState.addOrUpdateTask(payload, null);
      if (currentFormMode === 'create') window.RVState.clearDraftTask();
      taskBackdrop.hidden = true;
      activeBackdrop = null;
      window.RVToast.show(currentFormMode === 'edit' ? 'Đã cập nhật việc.' : 'Đã thêm việc mới.');
      dispatchDataChanged();
    });

    // Confirm Swap
    document.getElementById('rv-swap-confirm').addEventListener('click', function () {
      if (!pendingTaskPayload || !selectedSwapTaskId) return;
      window.RVState.addOrUpdateTask(pendingTaskPayload, selectedSwapTaskId);
      if (currentFormMode === 'create') window.RVState.clearDraftTask();
      pendingTaskPayload = null;
      taskBackdrop.hidden = true;
      activeBackdrop = null;
      window.RVToast.show('Đã hoán đổi và lưu việc mới.');
      dispatchDataChanged();
    });

    // Detail Modal handlers
    document.getElementById('rv-detail-close').addEventListener('click', function () {
      closeBackdrop(detailBackdrop);
    });
    document.getElementById('rv-detail-toggle-done').addEventListener('click', function () {
      if (!currentDetailTaskId) return;
      window.RVState.toggleTaskDone(currentDetailTaskId);
      closeBackdrop(detailBackdrop);
      window.RVToast.show('Đã cập nhật trạng thái việc.');
      dispatchDataChanged();
    });
    document.getElementById('rv-detail-edit').addEventListener('click', function () {
      var state = window.RVState.load();
      var task = state.tasks.find(function (t) { return t.id === currentDetailTaskId; });
      if (!task) return;
      closeBackdrop(detailBackdrop);
      openTaskModal({ task: task });
    });
    document.getElementById('rv-detail-delete').addEventListener('click', function () {
      if (!currentDetailTaskId) return;
      window.RVState.deleteTask(currentDetailTaskId);
      closeBackdrop(detailBackdrop);
      window.RVToast.show('Đã xóa việc.');
      dispatchDataChanged();
    });

    // Day Popup Modal handlers
    document.getElementById('rv-day-popup-close').addEventListener('click', function () {
      closeBackdrop(dayBackdrop);
    });
    document.getElementById('rv-day-popup-dong').addEventListener('click', function () {
      closeBackdrop(dayBackdrop);
    });
    document.getElementById('rv-day-popup-add').addEventListener('click', function () {
      var dateToPrefill = currentDayPopupDate;
      closeBackdrop(dayBackdrop);
      openTaskModal({ date: dateToPrefill });
    });

    // Click outside & Escape key
    [taskBackdrop, detailBackdrop, dayBackdrop].forEach(function (backdrop) {
      backdrop.addEventListener('click', function (e) {
        if (e.target === backdrop) {
          closeBackdrop(backdrop);
        }
      });
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && activeBackdrop) {
        closeBackdrop(activeBackdrop);
      }
    });
  }

  global.RVModals = {
    openTaskModal: openTaskModal,
    openTaskDetailModal: openTaskDetailModal,
    openDayPopupModal: openDayPopupModal,
    hasOpenModal: function () {
      return !!activeBackdrop;
    }
  };
})(window);
