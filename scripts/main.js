// ====== Состояние ======
let aims = []; // массив целей

// ====== DOM элементы ======
const input = document.querySelector(".aim_tracker__input");
const addBtn = document.getElementById("addBtn");
const taskList = document.getElementById("taskList");

// ====== LocalStorage ======
function loadAims() {
  const stored = localStorage.getItem("aims");
  if (stored) {
    aims = JSON.parse(stored);
    aims.forEach(aim => {
      if (!aim.points) aim.points = [];
      if (!aim.description) aim.description = 'Описание цели...';
      if (aim.createdAt) aim.createdAt = new Date(aim.createdAt);
      if (aim.updatedAt) aim.updatedAt = new Date(aim.updatedAt);
    });
  }
}

function saveAims() {
  localStorage.setItem("aims", JSON.stringify(aims));
}

// ====== Добавление цели ======
addBtn.addEventListener("click", () => {
  const text = input.value.trim();
  if (!text) return;
  addAim(text);
  input.value = "";
});

function addAim(title) {
  title = title[0].toUpperCase() + title.slice(1);
  const now = new Date();
  const newAim = {
    id: Date.now(),
    title: title,
    description: 'Описание цели...',
    done: false,
    points: [],
    createdAt: now,
    updatedAt: now,
  };
  aims.push(newAim);
  saveAims();
  renderAims();
}

// ====== Рендеринг целей ======
function renderAims() {
  const openIds = taskList.dataset.openIds ? JSON.parse(taskList.dataset.openIds) : [];
  taskList.innerHTML = "";

  aims.forEach(aim => {
    const li = createAimElement(aim, openIds);
    taskList.appendChild(li);
  });
}

function createAimElement(aim, openIds) {
  const li = document.createElement("li");
  li.classList.add("aim-item");
  li.dataset.id = aim.id;

  li.appendChild(createAimHeader(aim));
  li.appendChild(createAimBody(aim));

  if (openIds.includes(String(aim.id))) {
    li.classList.add("aim-body__item_show");
  }

  return li;
}

// ====== Header цели ======
function createAimHeader(aim) {
  const header = document.createElement("div");
  header.classList.add("aim-header");

  const title = document.createElement("p");
  title.textContent = aim.title;
  title.classList.add("aim-title");
  if (aim.done) title.classList.add("done");

  const progress = document.createElement("p");
  progress.textContent = getProgress(aim);
  progress.style.color = parseInt(getProgress(aim)) === 0 ? "#dd5155"
                     : parseInt(getProgress(aim)) >= 100 ? "#70cf98"
                     : "#fdcc74";

  const createdAt = document.createElement("p");
  createdAt.textContent = aim.createdAt.toLocaleDateString();
  const updatedAt = document.createElement("p");
  updatedAt.textContent = aim.updatedAt.toLocaleDateString();

  const toggleIcon = document.createElement("span");
  toggleIcon.textContent = "▶";
  toggleIcon.classList.add("toggle-icon");
  toggleIcon.style.cursor = "pointer";

  header.append(title, progress, createdAt, updatedAt, toggleIcon);
  return header;
}

// ====== Body цели (с кнопкой редактирования после addPointBtn) ======
function createAimBody(aim) {
  const container = document.createElement("div");
  container.classList.add("aim-body__container");

  const hrBorder = document.createElement("div");
  hrBorder.classList.add("hr-border");

  const description = document.createElement("p");
  description.textContent = aim.description;
  description.classList.add("description-aim");

  const pointInput = document.createElement("input");
  pointInput.classList.add("input-purple");
  pointInput.type = "text";
  pointInput.placeholder = "Add point...";

  const addPointBtn = document.createElement("button");
  addPointBtn.classList.add("btn-purple");
  addPointBtn.textContent = "Add subtask";
  addPointBtn.addEventListener("click", () => {
    const text = pointInput.value.trim();
    if (!text) return;
    addPoint(aim.id, text);
    pointInput.value = "";
  });

  const pointInputContainer = document.createElement("div");
  pointInputContainer.classList.add("subtask-header");
  pointInputContainer.append(pointInput, addPointBtn);

  // ====== Кнопка редактирования цели ======
  const editAimSpan = document.createElement("span");
  editAimSpan.textContent = "Edit task";
  editAimSpan.classList.add("edit-aim");
  editAimSpan.style.cursor = "pointer";
  pointInputContainer.appendChild(editAimSpan); // добавляем после addPointBtn

  // ====== Обработчик редактирования ======
  editAimSpan.addEventListener("click", () => {
    const li = editAimSpan.closest(".aim-item");
    const bodyDesc = li.querySelector(".description-aim");

    const titleInput = document.createElement("input");
    titleInput.type = "text";
    titleInput.value = aim.title;
    titleInput.classList.add("input-gray");

    const descTextarea = document.createElement("textarea");
    descTextarea.value = aim.description;
    descTextarea.classList.add("input-gray");

    descTextarea.addEventListener("input", () => {
      descTextarea.style.height = "auto";          // сбрасываем текущую высоту
      descTextarea.style.height = descTextarea.scrollHeight + "px"; // ставим под контент
    });

    const saveBtn = document.createElement("button");
    saveBtn.textContent = "Save";
    saveBtn.classList.add("btn-gray");

    const cancelBtn = document.createElement("button");
    cancelBtn.textContent = "Cancel";
    cancelBtn.classList.add("btn-gray");

    aim.points.forEach(point => {
      const subAimLi = document.querySelector(`[data-point-id="${point.id}"]`);
      if (!subAimLi) return;

      const span = subAimLi.querySelector("span"); // теперь точно span подцели
      if (!span) return;

      const subAimInput = document.createElement("input");
      subAimInput.type = "text";
      subAimInput.value = point.title;
      subAimInput.classList.add("subaim-input"); // 👈 уникальный класс
      subAimInput.classList.add("input-gray");

      span.replaceWith(subAimInput);
    });

    const titleContainer = document.querySelector(`[data-id="${aim.id}"]`);
    const title = titleContainer.querySelector('.aim-title')
    title.replaceWith(titleInput);
    bodyDesc.replaceWith(descTextarea);
    pointInputContainer.removeChild(editAimSpan);
    pointInputContainer.appendChild(saveBtn);
    pointInputContainer.appendChild(cancelBtn);

    saveBtn.addEventListener("click", () => {
      aim.title = titleInput.value.trim() || aim.title;
      aim.description = descTextarea.value.trim() || aim.description;
      aim.updatedAt = new Date();

      aim.points.forEach(point => {
        const subAimLi = document.querySelector(`[data-point-id="${point.id}"]`);
        const subAimInput = subAimLi.querySelector(".subaim-input");
        point.title = subAimInput.value.trim() || point.title;
        // aim.description = descTextarea.value.trim() || aim.description;
      });

      saveAims();
      renderAims();
    });

    cancelBtn.addEventListener("click", () => renderAims());
  });

  const ulPoints = document.createElement("ul");
  ulPoints.classList.add("aim-body__elements");
  aim.points.forEach(point => {
    ulPoints.appendChild(createPointElement(aim.id, point));
  });

  container.append(hrBorder, description, pointInputContainer, ulPoints);
  return container;
}

// ====== Подцели ======
function createPointElement(aimId, point) {
  const li = document.createElement("li");
  li.classList.add("aim-subitem");
  li.dataset.pointId = point.id; // <-- уникальный id подцели

  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.checked = point.done;
  checkbox.addEventListener("change", () => togglePoint(aimId, point.id));

  const span = document.createElement("span");
  span.textContent = point.title;
  if (point.done) span.classList.add("done");

  li.append(checkbox, span);
  return li;
}

// ====== Логика пунктов ======
function addPoint(aimId, title) {
  const aim = aims.find(a => a.id === aimId);
  if (!aim) return;
  const newPoint = { id: Date.now(), title, done: false };
  aim.points.push(newPoint);
  aim.updatedAt = new Date();
  saveAims();
  renderAims();
}

function togglePoint(aimId, pointId) {
  const aim = aims.find(a => a.id === aimId);
  if (!aim) return;
  const point = aim.points.find(p => p.id === pointId);
  if (point) {
    point.done = !point.done;
    aim.updatedAt = new Date();
    saveAims();
    renderAims();
  }
}

function getProgress(aim) {
  if (!aim.points || aim.points.length === 0) return aim.done ? "100%" : "0%";
  const doneCount = aim.points.filter(p => p.done).length;
  return Math.round((doneCount / aim.points.length) * 100) + "%";
}

// ====== Toggle раскрытия ======
taskList.addEventListener("click", e => {
  if (!e.target.classList.contains("toggle-icon")) return;

  const li = e.target.closest(".aim-item");
  if (!li) return;

  const aimId = li.dataset.id;
  const aim = aims.find(a => a.id == aimId);

  const titleInput = li.querySelector("input");
  const descTextarea = li.querySelector("textarea");
  if (titleInput && descTextarea) {
    aim.title = titleInput.value.trim() || aim.title;
    aim.description = descTextarea.value.trim() || aim.description;
    aim.updatedAt = new Date();
    saveAims();
  }

  li.classList.toggle("aim-body__item_show");

  const openIds = [...taskList.querySelectorAll(".aim-item.aim-body__item_show")]
                    .map(li => li.dataset.id);
  taskList.dataset.openIds = JSON.stringify(openIds);

  renderAims();
});

// ====== Запуск ======
loadAims();
renderAims();
