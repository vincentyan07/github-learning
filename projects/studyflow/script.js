const STORAGE_KEY = "studyflow-tasks";

const form = document.getElementById("task-form");
const taskInput = document.getElementById("task-input");

// 获取任务搜索框
const taskSearchInput = document.getElementById("task-search-input");

const taskDate = document.getElementById("task-date");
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

function loadTasks() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch (error) {
    console.error("读取本地任务失败：", error);
    return [];
  }
}

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function createTaskElement(task) {
  const li = document.createElement("li");

  const info = document.createElement("div");
  info.style.flex = "1";
  info.style.display = "flex";
  info.style.flexDirection = "column";
  info.style.gap = "2px";

  const nameEl = document.createElement("span");
  nameEl.textContent = task.name;
  nameEl.style.fontWeight = "600";
  if (task.done) {
    nameEl.style.textDecoration = "line-through";
    nameEl.style.color = "#9aa9c2";
  }

  const dateEl = document.createElement("span");
  dateEl.textContent = task.date ? "计划日期：" + task.date : "未设置日期";
  dateEl.style.fontSize = "13px";
  dateEl.style.color = "#5b6b85";

  info.appendChild(nameEl);
  info.appendChild(dateEl);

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



function renderTasks() {
  taskList.innerHTML = "";

  // 获取搜索关键词，并转换成小写
  const keyword = taskSearchInput.value.trim().toLowerCase();

  // 第一步：根据任务状态进行筛选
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

  // 第二步：根据搜索关键词进行筛选
  if (keyword) {
    filteredTasks = filteredTasks.filter(function (task) {
      return task.name.toLowerCase().includes(keyword);
    });
  }

  // 第三步：显示最终筛选结果
  filteredTasks.forEach(function (task) {
    taskList.appendChild(createTaskElement(task));
  });

  // 更新学习进度
  updateProgress();
}



function updateProgress() {
  const total = tasks.length;
  const done = tasks.filter(function (task) {
    return task.done;
  }).length;
  const percent = total === 0 ? 0 : Math.round((done / total) * 100);

  completedCount.textContent = done;
  totalCount.textContent = total;
  progressBar.max = 100;
  progressBar.value = percent;
}

function toggleTask(id) {
  tasks = tasks.map(function (task) {
    if (task.id === id) {
      return Object.assign({}, task, { done: !task.done });
    }
    return task;
  });
  saveTasks();
  renderTasks();
}

function deleteTask(id) {
  tasks = tasks.filter(function (task) {
    return task.id !== id;
  });
  saveTasks();
  renderTasks();
}

function editTask(id) {
  const task = tasks.find(function (item) {
    return item.id === id;
  });
  if (!task) {
    return;
  }

  const newName = prompt("请输入新的任务名称：", task.name);
  if (newName === null) {
    return;
  }

  const trimmedName = newName.trim();
  if (!trimmedName) {
    alert("任务名称不能为空，本次编辑已取消。");
    return;
  }

  const newDate = prompt("请输入新的计划日期（格式如 2026-01-01，留空表示不设置）：", task.date);
  if (newDate === null) {
    return;
  }

  tasks = tasks.map(function (item) {
    if (item.id === id) {
      return Object.assign({}, item, {
        name: trimmedName,
        date: newDate.trim(),
        done: item.done,
      });
    }
    return item;
  });

  saveTasks();
  renderTasks();
}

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
    done: false,
  });

  saveTasks();
  renderTasks();
  form.reset();
  taskInput.focus();
});

// 更新筛选按钮的选中状态
function updateFilterButtons() {
  filterAllBtn.classList.toggle("active", currentFilter === "all");
  filterActiveBtn.classList.toggle("active", currentFilter === "active");
  filterCompletedBtn.classList.toggle("active", currentFilter === "completed");

  filterAllBtn.setAttribute("aria-pressed", currentFilter === "all");
  filterActiveBtn.setAttribute("aria-pressed", currentFilter === "active");
  filterCompletedBtn.setAttribute("aria-pressed", currentFilter === "completed");
}

// 点击「全部任务」
filterAllBtn.addEventListener("click", function () {
  currentFilter = "all";
  updateFilterButtons();
  renderTasks();
});

// 点击「待完成」
filterActiveBtn.addEventListener("click", function () {
  currentFilter = "active";
  updateFilterButtons();
  renderTasks();
});

// 点击「已完成」
filterCompletedBtn.addEventListener("click", function () {
  currentFilter = "completed";
  updateFilterButtons();
  renderTasks();
});

// 搜索框输入时，实时更新任务列表
taskSearchInput.addEventListener("input", function () {
  renderTasks();
});

// 页面初始化
updateFilterButtons();
renderTasks();