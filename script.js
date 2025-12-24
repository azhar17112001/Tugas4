const STORAGE_KEY = "todo_app_tasks_v1";

const nowText = document.getElementById("nowText");
const taskForm = document.getElementById("taskForm");
const taskText = document.getElementById("taskText");
const priority = document.getElementById("priority");
const dueDate = document.getElementById("dueDate");
const msg = document.getElementById("msg");

const todoList = document.getElementById("todoList");
const doneList = document.getElementById("doneList");
const todoCount = document.getElementById("todoCount");
const doneCount = document.getElementById("doneCount");
const deleteAllBtn = document.getElementById("deleteAllBtn");

let tasks = loadTasks();

/* ===== TIME ===== */
function formatNow() {
  const d = new Date();
  const hari = d.toLocaleDateString("id-ID", { weekday: "long" });
  const tanggal = d.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
  const jam = d.toLocaleTimeString("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
  });
  return `${hari}, ${tanggal} • ${jam}`;
}
setInterval(() => (nowText.textContent = formatNow()), 1000);
nowText.textContent = formatNow();

/* ===== STORAGE ===== */
function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function loadTasks() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

/* ===== HELPERS ===== */
function showMsg(text, type = "info") {
  msg.textContent = text;
  if (type === "ok") msg.style.color = "var(--success)";
  else if (type === "err") msg.style.color = "var(--danger)";
  else msg.style.color = "var(--muted)";
}

function isOverdue(task) {
  if (!task.dueDate) return false;
  if (task.done) return false;

  const due = new Date(task.dueDate + "T23:59:59");
  return Date.now() > due.getTime();
}

function priorityLabel(p) {
  if (p === "high") return "High";
  if (p === "medium") return "Medium";
  return "Low";
}

/* ===== RENDER ===== */
function render() {
  todoList.innerHTML = "";
  doneList.innerHTML = "";

  const todo = tasks.filter((t) => !t.done);
  const done = tasks.filter((t) => t.done);

  todoCount.textContent = String(todo.length);
  doneCount.textContent = String(done.length);

  // Sorting: yang overdue di atas, lalu priority high->low, lalu createdAt terbaru
  todo.sort((a, b) => {
    const ao = isOverdue(a) ? 1 : 0;
    const bo = isOverdue(b) ? 1 : 0;
    if (ao !== bo) return bo - ao;

    const pr = { high: 3, medium: 2, low: 1 };
    if (pr[a.priority] !== pr[b.priority])
      return pr[b.priority] - pr[a.priority];

    return b.createdAt - a.createdAt;
  });

  done.sort((a, b) => (b.doneAt || 0) - (a.doneAt || 0));

  todo.forEach((task) => todoList.appendChild(renderItem(task)));
  done.forEach((task) => doneList.appendChild(renderItem(task)));
}

function renderItem(task) {
  const li = document.createElement("li");
  li.className = "item";

  const top = document.createElement("div");
  top.className = "item__top";

  const text = document.createElement("p");
  text.className = "item__text";
  text.textContent = task.text;

  const badges = document.createElement("div");
  badges.className = "badges";

  const pri = document.createElement("span");
  pri.className = `badge badge--${task.priority}`;
  pri.textContent = `Priority: ${priorityLabel(task.priority)}`;
  badges.appendChild(pri);

  if (task.dueDate) {
    const due = document.createElement("span");
    due.className = "badge";
    due.textContent = `Due: ${task.dueDate}`;
    badges.appendChild(due);
  }

  if (isOverdue(task)) {
    const od = document.createElement("span");
    od.className = "badge badge--overdue";
    od.textContent = "Overdue";
    badges.appendChild(od);
  }

  top.appendChild(text);
  top.appendChild(badges);

  const meta = document.createElement("div");
  meta.className = "item__meta";

  const created = new Date(task.createdAt).toLocaleString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  const leftMeta = document.createElement("span");
  leftMeta.textContent = `Created: ${created}`;

  const actions = document.createElement("div");
  actions.className = "actions";

  const check = document.createElement("label");
  check.className = "check";
  const cb = document.createElement("input");
  cb.type = "checkbox";
  cb.checked = task.done;

  cb.addEventListener("change", () => {
    task.done = cb.checked;
    task.doneAt = task.done ? Date.now() : null;
    saveTasks();
    render();
  });

  const checkText = document.createElement("span");
  checkText.textContent = "Done";
  check.appendChild(cb);
  check.appendChild(checkText);

  const del = document.createElement("button");
  del.className = "iconbtn";
  del.type = "button";
  del.textContent = "Delete";
  del.addEventListener("click", () => {
    tasks = tasks.filter((t) => t.id !== task.id);
    saveTasks();
    render();
  });

  actions.appendChild(check);
  actions.appendChild(del);

  meta.appendChild(leftMeta);
  meta.appendChild(actions);

  li.appendChild(top);
  li.appendChild(meta);

  return li;
}

/* ===== EVENTS ===== */
taskForm.addEventListener("submit", (e) => {
  e.preventDefault();

  const text = taskText.value.trim();
  if (text.length < 3) {
    showMsg("Tugas minimal 3 karakter.", "err");
    return;
  }

  const newTask = {
    id: Date.now(),
    text,
    priority: priority.value,
    dueDate: dueDate.value || "",
    createdAt: Date.now(),
    done: false,
    doneAt: null,
  };

  tasks.push(newTask);
  saveTasks();
  render();

  taskText.value = "";
  dueDate.value = "";
  priority.value = "medium";
  showMsg("Task berhasil ditambahkan.", "ok");
});

deleteAllBtn.addEventListener("click", () => {
  if (tasks.length === 0) {
    showMsg("Tidak ada task untuk dihapus.", "info");
    return;
  }

  const ok = confirm("Yakin mau hapus semua task?");
  if (!ok) return;

  tasks = [];
  saveTasks();
  render();
  showMsg("Semua task dihapus.", "ok");
});

/* FIRST RENDER */
render();
