
const STORAGE_KEY = "studyflow-tasks";

const form = document.getElementById("task-form");
const taskInput = document.getElementById("task-input");
const taskSearchInput = document.getElementById("task-search-input");
const taskDate = document.getElementById("task-date");
const taskPriority = document.getElementById("task-priority");

const taskList = document.getElementById("task-list");
const completedCount = document.getElementById("completed-count");
const totalCount = document.getElementById("total-count");
const progressBar = document.getElementById("progress-bar");

let tasks = loadTasks();

// 当前任务筛选状态
let currentFilter = "all";

// 获取三个筛选按钮
const filterAllBtn = document.getElementById("filter-all");
const filterActiveBtn = document.getElementById("filter-active");
const filterCompletedBtn = document.getElementById("filter-completed");

// 读取任务，同时兼容旧版本任务数据
function loadTasks() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    const loadedTasks = saved ? JSON.parse(saved) : [];

    if (!Array.isArray(loadedTasks)) {
      return [];
    }

    return loadedTasks.map(function (task) {
      return Object.assign({}, task, {
        priority: ["high", "medium", "low"].includes(task.priority)
          ? task.priority
          : "medium",
      });
    });
  } catch (error) {
    console.error("读取本地任务失败：", error);
    return [];
  }
}

// 保存任务
function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

// 获取优先级文字
function getPriorityText(priority) {
  const priorityNames = {
    high: "高优先级",
    medium: "中优先级",
    low: "低优先级",
  };

  return priorityNames[priority] || "中优先级";
}

// 获取优先级标签颜色
function getPriorityStyle(priority) {
  const styles = {
    high: {
      color: "#dc2626",
      background: "#fee2e2",
    },
    medium: {
      color: "#b45309",
      background: "#fef3c7",
    },
    low: {
      color: "#15803d",
      background: "#dcfce7",
    },
  };

  return styles[priority] || styles.medium;
}

// 创建任务列表中的单个任务
function createTaskElement(task) {
  const li = document.createElement("li");

  const info = document.createElement("div");
  info.style.flex = "1";
  info.style.display = "flex";
  info.style.flexDirection = "column";
  info.style.gap = "5px";

  // 任务名称
  const nameEl = document.createElement("span");
  nameEl.textContent = task.name;
  nameEl.style.fontWeight = "600";

  if (task.done) {
    nameEl.style.textDecoration = "line-through";
    nameEl.style.color = "#9aa9c2";
  }

  // 优先级标签
  const priorityEl = document.createElement("span");
  priorityEl.textContent = getPriorityText(task.priority);

  const priorityStyle = getPriorityStyle(task.priority);

  Object.assign(priorityEl.style, {
    display: "inline-block",
    width: "fit-content",
    padding: "3px 9px",
    fontSize: "12px",
    fontWeight: "600",
    color: priorityStyle.color,
    background: priorityStyle.background,
    borderRadius: "6px",
  });

  // 计划日期
  const dateEl = document.createElement("span");
  dateEl.textContent = task.date
    ? "计划日期：" + task.date
    : "未设置日期";

  dateEl.style.fontSize = "13px";
  dateEl.style.color = "#5b6b85";

  info.appendChild(nameEl);
  info.appendChild(priorityEl);
  info.appendChild(dateEl);

  // 完成按钮
  const doneBtn = document.createElement("button");
  doneBtn.type = "button";
  doneBtn.textContent = task.done ? "已完成" : "完成";
  doneBtn.disabled = task.done;

  Object.assign(doneBtn.style, {
    padding: "6px 14px",
    fontSize: "13px",
    fontWeight: "600",
    color: "#ffffff",
    background: task.done ? "#93c5fd" : "#3b82f6",
    border: "none",
    borderRadius: "8px",
    cursor: task.done ? "default" : "pointer",
  });

  doneBtn.addEventListener("click", function () {
    toggleTask(task.id);
  });

  // 编辑按钮
  const editBtn = document.createElement("button");
  editBtn.type = "button";
  editBtn.textContent = "编辑";

  Object.assign(editBtn.style, {
    padding: "6px 14px",
    fontSize: "13px",
    fontWeight: "600",
    color: "#8b5cf6",
    background: "#ede9fe",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
  });

  editBtn.addEventListener("click", function () {
    editTask(task.id);
  });

  // 删除按钮
  const deleteBtn = document.createElement("button");
  deleteBtn.type = "button";
  deleteBtn.textContent = "删除";

  Object.assign(deleteBtn.style, {
    padding: "6px 14px",
    fontSize: "13px",
    fontWeight: "600",
    color: "#dc2626",
    background: "#fee2e2",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
  });

  deleteBtn.addEventListener("click", function () {
    deleteTask(task.id);
  });

  li.appendChild(info);
  li.appendChild(doneBtn);
  li.appendChild(editBtn);
  li.appendChild(deleteBtn);

  return li;
}

// 渲染任务列表
function renderTasks() {
  taskList.innerHTML = "";

  const keyword = taskSearchInput.value.trim().toLowerCase();

  // 第一步：根据任务状态筛选
  let filteredTasks = tasks;

  if (currentFilter === "active") {
    filteredTasks = filteredTasks.filter(function (task) {
      return !task.done;
    });
  } else if (currentFilter === "completed") {
    filteredTasks = filteredTasks.filter(function (task) {
      return task.done;
    });
  }

  // 第二步：根据关键词搜索
  if (keyword) {
    filteredTasks = filteredTasks.filter(function (task) {
      return task.name.toLowerCase().includes(keyword);
    });
  }

  // 第三步：显示任务
  filteredTasks.forEach(function (task) {
    taskList.appendChild(createTaskElement(task));
  });

  updateProgress();
}

// 更新学习进度
function updateProgress() {
  const total = tasks.length;

  const done = tasks.filter(function (task) {
    return task.done;
  }).length;

  const percent = total === 0
    ? 0
    : Math.round((done / total) * 100);

  completedCount.textContent = done;
  totalCount.textContent = total;
  progressBar.max = 100;
  progressBar.value = percent;
}

// 切换任务完成状态
function toggleTask(id) {
  tasks = tasks.map(function (task) {
    if (task.id === id) {
      return Object.assign({}, task, {
        done: !task.done,
      });
    }

    return task;
  });

  saveTasks();
  renderTasks();
}

// 删除任务
function deleteTask(id) {
  tasks = tasks.filter(function (task) {
    return task.id !== id;
  });

  saveTasks();
  renderTasks();
}

// 编辑任务
function editTask(id) {
  const task = tasks.find(function (item) {
    return item.id === id;
  });

  if (!task) {
    return;
  }

  // 修改任务名称
  const newName = prompt("请输入新的任务名称：", task.name);

  if (newName === null) {
    return;
  }

  const trimmedName = newName.trim();

  if (!trimmedName) {
    alert("任务名称不能为空，本次编辑已取消。");
    return;
  }

  // 修改计划日期
  const newDate = prompt(
    "请输入新的计划日期（格式如 2026-01-01，留空表示不设置）：",
    task.date || ""
  );

  if (newDate === null) {
    return;
  }

  // 修改任务优先级
  const priorityOptions = {
    high: "1",
    medium: "2",
    low: "3",
  };

  const newPriority = prompt(
    "请选择新的任务优先级：\n1 = 高优先级\n2 = 中优先级\n3 = 低优先级",
    priorityOptions[task.priority] || "2"
  );

  if (newPriority === null) {
    return;
  }

  const priorityMap = {
    "1": "high",
    "2": "medium",
    "3": "low",
  };

  if (!priorityMap[newPriority.trim()]) {
    alert("请输入 1、2 或 3，本次编辑已取消。");
    return;
  }

  tasks = tasks.map(function (item) {
    if (item.id === id) {
      return Object.assign({}, item, {
        name: trimmedName,
        date: newDate.trim(),
        priority: priorityMap[newPriority.trim()],
      });
    }

    return item;
  });

  saveTasks();
  renderTasks();
}

// 添加新任务
form.addEventListener("submit", function (event) {
  event.preventDefault();

  const name = taskInput.value.trim();

  if (!name) {
    alert("请先输入学习任务再添加哦～");
    taskInput.focus();
    return;
  }

  tasks.push({
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    name: name,
    date: taskDate.value,
    priority: taskPriority.value,
    done: false,
  });

  saveTasks();
  renderTasks();

  form.reset();
  taskInput.focus();
});

// 更新筛选按钮选中状态
function updateFilterButtons() {
  filterAllBtn.classList.toggle("active", currentFilter === "all");
  filterActiveBtn.classList.toggle("active", currentFilter === "active");
  filterCompletedBtn.classList.toggle("active", currentFilter === "completed");

  filterAllBtn.setAttribute("aria-pressed", currentFilter === "all");
  filterActiveBtn.setAttribute("aria-pressed", currentFilter === "active");
  filterCompletedBtn.setAttribute("aria-pressed", currentFilter === "completed");
}

// 全部任务
filterAllBtn.addEventListener("click", function () {
  currentFilter = "all";
  updateFilterButtons();
  renderTasks();
});

// 待完成
filterActiveBtn.addEventListener("click", function () {
  currentFilter = "active";
  updateFilterButtons();
  renderTasks();
});

// 已完成
filterCompletedBtn.addEventListener("click", function () {
  currentFilter = "completed";
  updateFilterButtons();
  renderTasks();
});

// 实时搜索
taskSearchInput.addEventListener("input", function () {
  renderTasks();
});

// 页面初始化
updateFilterButtons();
renderTasks();
