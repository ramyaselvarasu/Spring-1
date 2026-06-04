/**
 * validation.js
 * TaskFlow — Sprint 2 SAC Project
 * Refactored to use JavaScript Classes: Task + TaskManager
 */

// ─────────────────────────────────────────────────────────────────────────────
// CLASS: Task
// Represents a single task object in JSON-compatible format.
// ─────────────────────────────────────────────────────────────────────────────

class Task {
  /**
   * Creates a new Task instance.
   * @param {number} id          - Unique task identifier
   * @param {string} name        - Task name
   * @param {string} description - Task description
   * @param {string} assignedTo  - Name of the person assigned to the task
   * @param {string} dueDate     - Due date in YYYY-MM-DD format
   * @param {string} status      - One of: TODO | IN PROGRESS | REVIEW | DONE
   * @param {string} priority    - One of: LOW | MEDIUM | URGENT
   */
  constructor(id, name, description, assignedTo, dueDate, status, priority = "LOW") {
    this.id          = id;
    this.name        = name;
    this.description = description;
    this.assignedTo  = assignedTo;
    this.dueDate     = dueDate;
    this.status      = status;
    this.priority    = priority;
  }

  /**
   * Returns the task data as a plain JSON-compatible object.
   * @returns {Object}
   */
  toJSON() {
    return {
      id:          this.id,
      name:        this.name,
      description: this.description,
      assignedTo:  this.assignedTo,
      dueDate:     this.dueDate,
      status:      this.status,
      priority:    this.priority
    };
  }

  /**
   * Returns a CSS class string for the task's status badge.
   * @returns {string}
   */
  getStatusClass() {
    const map = {
      "TODO":        "status-TODO",
      "IN PROGRESS": "status-IN_PROGRESS",
      "REVIEW":      "status-REVIEW",
      "DONE":        "status-DONE"
    };
    return map[this.status] || "status-TODO";
  }

  /**
   * Formats the due date for display.
   * @returns {string}
   */
  getFormattedDate() {
    if (!this.dueDate) return "No date";
    const [year, month, day] = this.dueDate.split("-");
    const months = ["Jan","Feb","Mar","Apr","May","Jun",
                    "Jul","Aug","Sep","Oct","Nov","Dec"];
    return `${months[parseInt(month, 10) - 1]} ${parseInt(day, 10)}, ${year}`;
  }
}


// ─────────────────────────────────────────────────────────────────────────────
// CLASS: TaskManager
// Manages the task array and all CRUD operations.
// ─────────────────────────────────────────────────────────────────────────────

class TaskManager {
  constructor() {
    /** @type {Task[]} Internal array that stores all task objects */
    this.tasks   = [];
    /** @type {number} Auto-incrementing counter for unique task IDs */
    this.nextId  = 1;
  }

  /**
   * Adds a new Task to the tasks array.
   * The id is auto-incremented to ensure it is always unique.
   * @param {string} name
   * @param {string} description
   * @param {string} assignedTo
   * @param {string} dueDate
   * @param {string} status
   * @param {string} priority
   * @returns {Task} The newly created Task instance
   */
  addTask(name, description, assignedTo, dueDate, status, priority = "LOW") {
    const task = new Task(
      this.nextId++,   // unique, incrementing id
      name,
      description,
      assignedTo,
      dueDate,
      status,
      priority
    );
    this.tasks.unshift(task); // add to the front of the array
    return task;
  }

  /**
   * Deletes a task from the tasks array by its id.
   * @param {number} id - The id of the task to remove
   * @returns {boolean} true if a task was removed, false if not found
   */
  deleteTask(id) {
    const before = this.tasks.length;
    this.tasks = this.tasks.filter(task => task.id !== id);
    return this.tasks.length < before;
  }

  /**
   * Finds and returns a task by its id.
   * @param {number} id
   * @returns {Task|undefined}
   */
  getTaskById(id) {
    return this.tasks.find(task => task.id === id);
  }

  /**
   * Updates the priority of a task by its id.
   * @param {number} id
   * @param {string} priority - "LOW" | "MEDIUM" | "URGENT"
   */
  setTaskPriority(id, priority) {
    const task = this.getTaskById(id);
    if (task) task.priority = priority;
  }

  /**
   * Returns the current number of tasks.
   * @returns {number}
   */
  getCount() {
    return this.tasks.length;
  }
}


// ─────────────────────────────────────────────────────────────────────────────
// INITIALISE TaskManager + SEED SAMPLE DATA
// ─────────────────────────────────────────────────────────────────────────────

const taskManager = new TaskManager();

// Add 5 sample tasks programmatically via taskManager.addTask()
taskManager.addTask(
  "Sprint Review Presentation",
  "Prepare the team demo for the Sprint 2 Review session and push final code to the Git repository.",
  "Team",
  "2025-06-28",
  "TODO",
  "URGENT"
);
taskManager.addTask(
  "Create Task Card & List Layout",
  "Design and build the task card component and a list group to display multiple task cards.",
  "Meera V",
  "2025-06-25",
  "IN PROGRESS",
  "URGENT"
);
taskManager.addTask(
  "Implement Form Validation",
  "Add JavaScript validation for all form fields with meaningful error messages on submission.",
  "Priya S",
  "2025-06-22",
  "REVIEW",
  "MEDIUM"
);
taskManager.addTask(
  "Build Task Form Component",
  "Implement the task creation form with all required input fields and Bootstrap styling.",
  "Arun K",
  "2025-06-20",
  "DONE",
  "MEDIUM"
);
taskManager.addTask(
  "Design Login & Registration Pages",
  "Create wireframes and implement Bootstrap UI for user login and registration screens.",
  "Rasika R",
  "2025-06-15",
  "DONE",
  "LOW"
);


// ─────────────────────────────────────────────────────────────────────────────
// HELPER: escapeHTML
// Prevents XSS when rendering user-supplied strings into the DOM.
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Safely escapes a string for insertion into innerHTML.
 * @param {string} str
 * @returns {string}
 */
function escapeHTML(str) {
  const div = document.createElement("div");
  div.appendChild(document.createTextNode(str));
  return div.innerHTML;
}


// ─────────────────────────────────────────────────────────────────────────────
// RENDER
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Renders all tasks from taskManager.tasks into the #taskList container.
 */
function renderTasks() {
  const listEl  = document.getElementById("taskList");
  const countEl = document.getElementById("taskCount");

  countEl.textContent = `${taskManager.getCount()} task${taskManager.getCount() !== 1 ? "s" : ""}`;

  if (taskManager.getCount() === 0) {
    listEl.innerHTML = `
      <div style="text-align:center; padding:3rem 1rem; color:var(--muted);">
        <i class="bi bi-inbox" style="font-size:2.5rem; display:block; margin-bottom:0.75rem;"></i>
        No tasks yet. Add one using the form!
      </div>`;
    return;
  }

  listEl.innerHTML = taskManager.tasks.map(task => `
    <div class="task-card ${task.priority === 'URGENT' ? 'urgent' : ''}" id="task-${task.id}">
      <div style="display:flex; align-items:flex-start; justify-content:space-between; gap:0.5rem; margin-bottom:0.35rem;">
        <div class="task-name">${escapeHTML(task.name)}</div>
        <div style="display:flex; align-items:center; gap:0.4rem;">
          <select
            class="priority-select priority-${task.priority}"
            onchange="handlePriorityChange(${task.id}, this.value)"
            title="Set priority"
          >
            <option value="LOW"    ${task.priority === 'LOW'    ? 'selected' : ''}>⬇ LOW</option>
            <option value="MEDIUM" ${task.priority === 'MEDIUM' ? 'selected' : ''}>➡ MEDIUM</option>
            <option value="URGENT" ${task.priority === 'URGENT' ? 'selected' : ''}>🔴 URGENT</option>
          </select>
          <button class="btn-delete" onclick="handleDeleteTask(${task.id})" title="Delete task">
            <i class="bi bi-trash3"></i>
          </button>
        </div>
      </div>
      <div class="task-desc">${escapeHTML(task.description)}</div>
      <div class="task-meta">
        <div style="display:flex; gap:0.75rem; flex-wrap:wrap;">
          <span class="task-meta-item">
            <i class="bi bi-person"></i> ${escapeHTML(task.assignedTo)}
          </span>
          <span class="task-meta-item">
            <i class="bi bi-calendar3"></i> ${task.getFormattedDate()}
          </span>
        </div>
        <span class="status-badge ${task.getStatusClass()}">${task.status}</span>
      </div>
    </div>
  `).join("");
}


// ─────────────────────────────────────────────────────────────────────────────
// EVENT HANDLERS (called from HTML via onclick / onchange)
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Deletes a task via TaskManager and re-renders the list.
 * Uses task.id to find and remove the correct task object from the array.
 * @param {number} id
 */
function handleDeleteTask(id) {
  taskManager.deleteTask(id);  // removes from internal tasks array by id
  renderTasks();
}

/**
 * Updates a task's priority via TaskManager.
 * Updates the card DOM directly without a full re-render.
 * @param {number} id
 * @param {string} priority
 */
function handlePriorityChange(id, priority) {
  taskManager.setTaskPriority(id, priority);   // update object in array

  const card = document.getElementById(`task-${id}`);
  if (!card) return;

  // URGENT → red background; LOW/MEDIUM → default
  if (priority === "URGENT") {
    card.classList.add("urgent");
  } else {
    card.classList.remove("urgent");
  }

  const select = card.querySelector(".priority-select");
  if (select) select.className = `priority-select priority-${priority}`;
}


// ─────────────────────────────────────────────────────────────────────────────
// FORM VALIDATION
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Validates a single form field and sets is-valid / is-invalid classes.
 * @param {HTMLElement} field
 * @returns {boolean}
 */
function validateField(field) {
  const value = field.value.trim();
  let isValid = true;

  field.classList.remove("is-invalid", "is-valid");

  if (!value) {
    isValid = false;
  }
  if (field.id === "taskName" && value.length > 0 && value.length < 3) {
    isValid = false;
  }
  if (field.id === "taskDesc" && value.length > 0 && value.length < 5) {
    isValid = false;
  }
  if (field.tagName === "SELECT" && value === "") {
    isValid = false;
  }

  field.classList.add(isValid ? "is-valid" : "is-invalid");
  return isValid;
}

/**
 * Validates all form fields on submit.
 * @returns {boolean} true if all fields are valid
 */
function validateForm() {
  const fieldIds = ["taskName", "taskDesc", "taskAssigned", "taskDue", "taskStatus"];
  let allValid = true;

  fieldIds.forEach(id => {
    const field = document.getElementById(id);
    if (!validateField(field)) allValid = false;
  });

  return allValid;
}


// ─────────────────────────────────────────────────────────────────────────────
// TOAST
// ─────────────────────────────────────────────────────────────────────────────

function showToast() {
  const toast = document.getElementById("toast");
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 2500);
}


// ─────────────────────────────────────────────────────────────────────────────
// FORM SUBMIT
// ─────────────────────────────────────────────────────────────────────────────

document.getElementById("taskForm").addEventListener("submit", function (e) {
  e.preventDefault();

  if (!validateForm()) return;

  // Add task via TaskManager (id is auto-incremented, stored in tasks array)
  taskManager.addTask(
    document.getElementById("taskName").value.trim(),
    document.getElementById("taskDesc").value.trim(),
    document.getElementById("taskAssigned").value.trim(),
    document.getElementById("taskDue").value,
    document.getElementById("taskStatus").value,
    "LOW"
  );

  renderTasks();
  showToast();

  this.reset();
  this.querySelectorAll(".is-valid, .is-invalid").forEach(el => {
    el.classList.remove("is-valid", "is-invalid");
  });
});


// ─────────────────────────────────────────────────────────────────────────────
// LIVE VALIDATION (on blur)
// ─────────────────────────────────────────────────────────────────────────────

["taskName", "taskDesc", "taskAssigned", "taskDue", "taskStatus"].forEach(id => {
  const el = document.getElementById(id);
  if (el) el.addEventListener("blur", () => validateField(el));
});


// ─────────────────────────────────────────────────────────────────────────────
// INIT
// ─────────────────────────────────────────────────────────────────────────────

renderTasks();
