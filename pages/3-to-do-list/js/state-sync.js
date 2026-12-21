(function () {
    "use strict";

    if (!window.RVState) return;

    const S = window.RVState;

    function normalizeName(str) {
        return String(str || "").trim().toLowerCase();
    }

    function goalIdToCode(goalId) {
        if (goalId === "mt1") return "MT1";
        if (goalId === "mt2") return "MT2";
        if (goalId === "mt3") return "MT3";
        return "none";
    }

    function codeToGoalId(code) {
        if (code === "MT1") return "mt1";
        if (code === "MT2") return "mt2";
        if (code === "MT3") return "mt3";
        return null;
    }

    function taskToQuadrant(t) {
        if (t.important && t.urgent) return "lam-ngay";
        if (t.important) return "len-lich";
        if (t.urgent) return "nho-nguoi-khac";
        return "loai-bo";
    }

    function quadrantToFlags(quadrant) {
        if (quadrant === "lam-ngay") return { important: true, urgent: true };
        if (quadrant === "len-lich") return { important: true, urgent: false };
        if (quadrant === "nho-nguoi-khac") return { important: false, urgent: true };
        return { important: false, urgent: false };
    }

    function formatToMMDD(dateStr) {
        const s = String(dateStr || "");
        if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s.slice(5);
        if (/^\d{2}-\d{2}$/.test(s)) return s;
        return "12-03";
    }

    function formatToYYYYMMDD(mmdd) {
        const s = String(mmdd || "");
        if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
        if (/^\d{2}-\d{2}$/.test(s)) return `2026-${s}`;
        return "2026-12-03";
    }

    function getAllDomTasks() {
        const seen = new Set();
        const all = [];
        Object.keys(matrixTasks).forEach(function (q) {
            matrixTasks[q].forEach(function (el) {
                if (!seen.has(el)) {
                    seen.add(el);
                    all.push(el);
                }
            });
        });
        if (Array.isArray(projects)) {
            projects.forEach(function (p) {
                p.tasks.forEach(function (el) {
                    if (!seen.has(el)) {
                        seen.add(el);
                        all.push(el);
                    }
                });
            });
        }
        return all;
    }

    // Đồng bộ trạng thái khi người dùng bấm hoàn thành trong To-do list
    window.rvTodoSyncToggle = function (taskEl) {
        const state = S.load();
        const title = taskEl.querySelector(".task-title").textContent;
        const key = normalizeName(title);
        const completed = taskEl.classList.contains("completed");
        const stateId = taskEl.dataset.stateId;

        let matched = null;
        if (stateId) {
            matched = state.tasks.find(function (t) { return t.id === stateId; });
        }
        if (!matched) {
            matched = state.tasks.find(function (t) { return normalizeName(t.name) === key; });
        }
        if (matched) {
            matched.done = completed;
        }

        if (!state.todoStatusOverrides || typeof state.todoStatusOverrides !== "object") {
            state.todoStatusOverrides = {};
        }
        state.todoStatusOverrides[key] = completed;
        S.save(state);
    };

    // Lưu việc mới thêm từ To-do list vào localStorage dùng chung
    window.rvTodoSyncAdd = function (taskEl, payload) {
        const state = S.load();
        const flags = quadrantToFlags(payload.quadrant);
        const newTask = {
            id: `task-${Date.now()}`,
            name: payload.name,
            group: payload.group || "Chung",
            goalId: codeToGoalId(payload.goalCode),
            important: flags.important,
            urgent: flags.urgent,
            importanceLabel: flags.important ? "Cao" : "Thấp",
            minutes: Math.max(1, Number(payload.minutes) || 30),
            date: formatToYYYYMMDD(payload.date),
            time: "09:00",
            done: false,
            projectName: payload.projectName || "",
            notes: "",
            source: "to-do-list",
        };
        taskEl.dataset.stateId = newTask.id;
        state.tasks.push(newTask);
        S.save(state);
    };

    // Khởi tạo: đồng bộ trạng thái & nạp các việc được thêm từ các trang khác / phiên trước
    function hydrateFromState() {
        S.init();
        const state = S.load();
        const domTasks = getAllDomTasks();
        const domByName = new Map();

        domTasks.forEach(function (el) {
            const key = normalizeName(el.querySelector(".task-title").textContent);
            domByName.set(key, el);
        });

        // 1. Áp dụng trạng thái đã lưu cho các việc mẫu sẵn trong HTML
        const overrides = state.todoStatusOverrides || {};
        domTasks.forEach(function (el) {
            const key = normalizeName(el.querySelector(".task-title").textContent);
            const stateMatch = state.tasks.find(function (t) {
                return normalizeName(t.name) === key;
            });
            if (stateMatch) {
                el.dataset.stateId = stateMatch.id;
                setTaskStatus(el, !!stateMatch.done);
            } else if (Object.prototype.hasOwnProperty.call(overrides, key)) {
                setTaskStatus(el, !!overrides[key]);
            }
        });

        // 2. Nạp thêm các việc người dùng tạo mới (từ To-do list, Focus time, Thống kê, Lịch)
        let addedAny = false;
        state.tasks.forEach(function (t) {
            const isDefaultSeed = String(t.id || "").startsWith("task-w49-");
            if (isDefaultSeed) return;

            const key = normalizeName(t.name);
            if (domByName.has(key)) return;

            const quadrant = taskToQuadrant(t);
            const goalCode = goalIdToCode(t.goalId);
            const mmdd = formatToMMDD(t.date);
            const details = `${t.group || "Chung"} · ${Number(t.minutes) || 30} phút`;
            const el = createTask(t.name, details, mmdd, quadrant, goalCode, !!t.done);
            el.dataset.stateId = t.id;

            if (matrixTasks[quadrant]) {
                matrixTasks[quadrant].unshift(el);
                addedAny = true;
            }
            if (t.projectName && Array.isArray(projects)) {
                projects.forEach(function (p) {
                    if (p.name === t.projectName) {
                        p.tasks.unshift(el);
                    }
                });
            }
        });

        if (addedAny) {
            renderTaskGroups();
        } else {
            filterTasks();
        }
    }

    hydrateFromState();
})();
