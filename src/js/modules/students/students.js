import { bootAdminPage } from "../../utils/page.js";
import { initIcons } from "../../utils/icons.js";
import { renderPageHeader } from "../../components/page-header.js";
import { renderStatCards } from "../../components/stat-card.js";
import { showModal } from "../../components/modal.js";
import { showToast } from "../../components/notifications.js";
import { students as mockStudents, studentStats } from "../../data/mock/students.js";
import { classes, streams } from "../../data/mock/school.js";
import { guardians } from "../../data/mock/guardians.js";
import { DEMO_SCHOOL } from "../../config/identity.js";
import { formatMWK } from "../../utils/currency.js";
import { formatDate } from "../../utils/dates.js";

const STORAGE_KEY = "ziva_students_demo_v1";
const state = { query: "", className: "", status: "" };
const baseSampleCount = mockStudents.length;
const baseActiveCount = mockStudents.filter((student) => student.status === "Active").length;
let studentList = loadStudents();

const HTML_ENTITIES = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#039;",
};

function loadStudents() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return [...mockStudents];
    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) && parsed.length ? parsed : [...mockStudents];
  } catch {
    return [...mockStudents];
  }
}

function persistStudents() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(studentList));
  } catch {
    // Demo persistence is optional; the in-memory list still works.
  }
}

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (char) => HTML_ENTITIES[char]);
}

function getFiltered() {
  const query = state.query.toLowerCase().trim();
  return studentList.filter((student) => {
    const matchesQuery = !query
      || student.name.toLowerCase().includes(query)
      || student.id.toLowerCase().includes(query)
      || student.guardian.toLowerCase().includes(query);
    const matchesClass = !state.className || student.className === state.className;
    const matchesStatus = !state.status || student.status === state.status;
    return matchesQuery && matchesClass && matchesStatus;
  });
}

function statusBadge(status) {
  if (status === "Active") return '<span class="badge-green">Active</span>';
  if (status === "Inactive") return '<span class="badge-gray">Inactive</span>';
  return `<span class="badge-gray">${escapeHtml(status)}</span>`;
}

function balanceCell(amount) {
  if (!amount || amount === 0) return '<span class="text-emerald-700 font-medium">Cleared</span>';
  return `<span class="text-ink-900 font-medium">${formatMWK(amount)}</span>`;
}

function renderSummaryCards() {
  const owingCount = studentList.filter((student) => student.feesBalance > 0).length;
  const addedCount = studentList.length - baseSampleCount;
  const activeCount = studentList.filter((student) => student.status === "Active").length;
  const activeDelta = activeCount - baseActiveCount;

  renderStatCards("stat-cards", [
    { label: "Total", value: (studentStats.total + addedCount).toLocaleString(), accent: "text-ink-950", note: "school-wide" },
    { label: "Active", value: (studentStats.active + activeDelta).toLocaleString(), accent: "text-emerald-700", note: "school-wide" },
    { label: "New this term", value: (studentStats.newThisTerm + Math.max(addedCount, 0)).toLocaleString(), accent: "text-brand-700" },
    { label: "Fees owing", value: owingCount.toLocaleString(), accent: "text-amber-700", note: "sample records" },
  ]);
}

function renderTable() {
  const tbody = document.getElementById("students-body");
  const countEl = document.getElementById("showing-count");
  if (!tbody) return;

  const rows = getFiltered();
  if (countEl) countEl.textContent = rows.length;

  if (!rows.length) {
    tbody.innerHTML = `
      <tr>
        <td colspan="7" class="px-4 py-12 text-center">
          <p class="text-sm font-medium text-ink-700">No students found</p>
          <p class="text-sm text-ink-400 mt-1">Try adjusting your search or filters.</p>
        </td>
      </tr>`;
    return;
  }

  tbody.innerHTML = rows.map((student) => {
    const initials = student.name.split(" ").map((part) => part[0]).slice(0, 2).join("");
    return `
      <tr>
        <td>
          <div class="flex items-center gap-3">
            <div class="w-9 h-9 rounded-full bg-brand-50 text-brand-700 flex items-center justify-center text-[11px] font-bold flex-shrink-0">${escapeHtml(initials)}</div>
            <div>
              <p class="font-medium text-ink-900 leading-tight">${escapeHtml(student.name)}</p>
              <p class="text-xs text-ink-400 mt-0.5">${student.gender === "F" ? "Female" : "Male"} · ${escapeHtml(student.stream)}</p>
            </div>
          </div>
        </td>
        <td class="font-mono text-xs text-ink-600">${escapeHtml(student.id)}</td>
        <td>${escapeHtml(student.className)}</td>
        <td>
          <p class="text-ink-800">${escapeHtml(student.guardian)}</p>
          <p class="text-xs text-ink-400 mt-0.5">${escapeHtml(student.guardianPhone)}</p>
        </td>
        <td>${balanceCell(student.feesBalance)}</td>
        <td>${statusBadge(student.status)}</td>
        <td class="text-right">
          <button class="btn-ghost px-2 py-2" data-view="${escapeHtml(student.id)}" aria-label="View ${escapeHtml(student.name)}" title="View profile">
            <i data-lucide="chevron-right" class="w-4 h-4"></i>
          </button>
        </td>
      </tr>`;
  }).join("");

  initIcons();
}

function populateClassFilter() {
  const select = document.getElementById("class-filter");
  if (!select) return;

  const names = classes.map((item) => item.name).sort();
  select.innerHTML = `
    <option value=""${state.className === "" ? " selected" : ""}>All classes</option>
    ${names.map((name) => `<option value="${escapeHtml(name)}"${state.className === name ? " selected" : ""}>${escapeHtml(name)}</option>`).join("")}`;
}

function detail(label, value) {
  return `
    <div class="p-3 rounded-lg bg-surface-muted">
      <p class="text-xs font-semibold uppercase tracking-wider text-ink-500">${escapeHtml(label)}</p>
      <p class="mt-1 text-sm font-medium text-ink-900">${value}</p>
    </div>`;
}

function profileBody(student) {
  return `
    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
      ${detail("Admission no.", escapeHtml(student.id))}
      ${detail("Status", statusBadge(student.status))}
      ${detail("Class", escapeHtml(student.className))}
      ${detail("Stream", escapeHtml(student.stream))}
      ${detail("Gender", student.gender === "F" ? "Female" : "Male")}
      ${detail("Enrolled on", formatDate(student.enrolledOn))}
      ${detail("Guardian", escapeHtml(student.guardian))}
      ${detail("Guardian phone", escapeHtml(student.guardianPhone))}
      <div class="sm:col-span-2">
        ${detail("Fees balance", student.feesBalance > 0 ? formatMWK(student.feesBalance) : "Cleared")}
      </div>
    </div>`;
}

function nextStudentId() {
  const highest = studentList.reduce((max, student) => {
    const match = student.id.match(/^STU-2026-(\d+)$/);
    return match ? Math.max(max, Number(match[1])) : max;
  }, 0);
  return `STU-2026-${String(highest + 1).padStart(3, "0")}`;
}

function guardianOptions() {
  const names = [...new Set([
    ...guardians.map((guardian) => guardian.name),
    ...studentList.map((student) => student.guardian),
  ])].sort();
  return names.map((name) => `<option value="${escapeHtml(name)}"></option>`).join("");
}

function selectOptions(values, selectedValue) {
  return values.map((value) => `
    <option value="${escapeHtml(value)}"${value === selectedValue ? " selected" : ""}>${escapeHtml(value)}</option>`).join("");
}

function openStudentForm(existing = null) {
  const isEdit = Boolean(existing);
  const id = existing?.id || nextStudentId();
  const gender = existing?.gender || "F";
  const className = existing?.className || classes[0].name;
  const stream = existing?.stream || streams[0];
  const status = existing?.status || "Active";
  const enrolledOn = existing?.enrolledOn || new Date().toISOString().slice(0, 10);
  const balance = existing?.feesBalance ?? 0;

  const body = `
    <form id="student-form" class="space-y-4">
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label class="label" for="sf-name">Full name</label>
          <input id="sf-name" class="input" value="${escapeHtml(existing?.name || "")}" placeholder="e.g. Chisomo Banda" required />
        </div>
        <div>
          <label class="label" for="sf-id">Admission no.</label>
          <input id="sf-id" class="input bg-surface-muted" value="${escapeHtml(id)}" readonly />
        </div>
        <div>
          <label class="label" for="sf-gender">Gender</label>
          <select id="sf-gender" class="input">
            <option value="F"${gender === "F" ? " selected" : ""}>Female</option>
            <option value="M"${gender === "M" ? " selected" : ""}>Male</option>
          </select>
        </div>
        <div>
          <label class="label" for="sf-class">Class</label>
          <select id="sf-class" class="input">${selectOptions(classes.map((item) => item.name), className)}</select>
        </div>
        <div>
          <label class="label" for="sf-stream">Stream</label>
          <select id="sf-stream" class="input">${selectOptions(streams, stream)}</select>
        </div>
        <div>
          <label class="label" for="sf-status">Status</label>
          <select id="sf-status" class="input">${selectOptions(["Active", "Inactive"], status)}</select>
        </div>
        <div class="sm:col-span-2">
          <label class="label" for="sf-guardian">Guardian</label>
          <input id="sf-guardian" class="input" list="guardian-options" value="${escapeHtml(existing?.guardian || "")}" placeholder="Parent or guardian name" required />
          <datalist id="guardian-options">${guardianOptions()}</datalist>
        </div>
        <div>
          <label class="label" for="sf-phone">Guardian phone</label>
          <input id="sf-phone" class="input" value="${escapeHtml(existing?.guardianPhone || "")}" placeholder="+265 ..." />
        </div>
        <div>
          <label class="label" for="sf-balance">Fee balance (MWK)</label>
          <input id="sf-balance" class="input" type="number" min="0" step="1000" value="${balance}" />
        </div>
        <div class="sm:col-span-2">
          <label class="label" for="sf-enrolled">Enrolled on</label>
          <input id="sf-enrolled" class="input" type="date" value="${escapeHtml(enrolledOn)}" />
        </div>
      </div>
    </form>`;

  showModal({
    title: isEdit ? "Edit student" : "Register student",
    body,
    confirmText: isEdit ? "Save changes" : "Register student",
    onConfirm: (wrapper) => {
      const value = (selector) => wrapper.querySelector(selector)?.value.trim() ?? "";
      const name = value("#sf-name");
      const guardianName = value("#sf-guardian");

      if (!name || !guardianName) {
        showToast("Full name and guardian are required.", "error");
        return false;
      }

      const record = {
        id,
        name,
        gender: value("#sf-gender") || "F",
        className: value("#sf-class") || classes[0].name,
        stream: value("#sf-stream") || streams[0],
        status: value("#sf-status") || "Active",
        guardian: guardianName,
        guardianPhone: value("#sf-phone"),
        feesBalance: Number(value("#sf-balance")) || 0,
        enrolledOn: value("#sf-enrolled") || new Date().toISOString().slice(0, 10),
      };

      if (isEdit) {
        const index = studentList.findIndex((student) => student.id === existing.id);
        if (index >= 0) studentList[index] = record;
      } else {
        studentList.unshift(record);
      }

      persistStudents();
      refresh();
      showToast(isEdit ? `${record.name} updated.` : `${record.name} registered.`, "success");
    },
  });
}

function toggleStatus(id) {
  const student = studentList.find((item) => item.id === id);
  if (!student) return;
  student.status = student.status === "Active" ? "Inactive" : "Active";
  persistStudents();
  refresh();
  showToast(`${student.name} marked ${student.status}.`, "success");
}

function confirmRemove(student) {
  showModal({
    title: "Remove student?",
    body: `<p>Remove <span class="font-semibold text-ink-900">${escapeHtml(student.name)}</span> from the demo directory? This only affects this browser's demo data.</p>`,
    confirmText: "Remove",
    onConfirm: () => {
      studentList = studentList.filter((item) => item.id !== student.id);
      persistStudents();
      refresh();
      showToast(`${student.name} removed from the demo directory.`, "info");
    },
  });
}

function openProfile(id) {
  const student = studentList.find((item) => item.id === id);
  if (!student) return;

  const modal = showModal({
    title: escapeHtml(student.name),
    body: profileBody(student),
    footer: `
      <button class="btn-secondary" data-modal-close>Close</button>
      <button class="btn-ghost text-rose-600" id="profile-remove">Remove</button>
      <button class="btn-ghost" id="profile-status">${student.status === "Active" ? "Deactivate" : "Activate"}</button>
      <button class="btn-primary" id="profile-edit">Edit student</button>`,
  });

  modal.element.querySelector("#profile-edit")?.addEventListener("click", () => {
    modal.close();
    openStudentForm(student);
  });
  modal.element.querySelector("#profile-status")?.addEventListener("click", () => {
    toggleStatus(student.id);
    modal.close();
  });
  modal.element.querySelector("#profile-remove")?.addEventListener("click", () => {
    modal.close();
    confirmRemove(student);
  });
}

function exportCsv() {
  const rows = getFiltered();
  const header = ["Admission No", "Name", "Gender", "Class", "Stream", "Guardian", "Guardian phone", "Status", "Fees balance", "Enrolled on"];
  const lines = [
    header,
    ...rows.map((student) => [
      student.id,
      student.name,
      student.gender === "F" ? "Female" : "Male",
      student.className,
      student.stream,
      student.guardian,
      student.guardianPhone,
      student.status,
      student.feesBalance,
      student.enrolledOn,
    ]),
  ].map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(",")).join("\n");

  const blob = new Blob([lines], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `students-${DEMO_SCHOOL.academicYear.replace("/", "-")}.csv`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
  showToast(`Exported ${rows.length} student${rows.length === 1 ? "" : "s"}.`, "success");
}

function resetDemo() {
  showModal({
    title: "Reset demo data?",
    body: "<p>Restore the original sample students and remove any changes saved in this browser.</p>",
    confirmText: "Reset",
    onConfirm: () => {
      studentList = [...mockStudents];
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch {
        // Ignore storage errors in private browser modes.
      }
      refresh();
      showToast("Demo student data reset.", "info");
    },
  });
}

function refresh() {
  renderSummaryCards();
  populateClassFilter();
  renderTable();
}

function wireFilters() {
  document.getElementById("student-search")?.addEventListener("input", (event) => {
    state.query = event.target.value;
    renderTable();
  });
  document.getElementById("class-filter")?.addEventListener("change", (event) => {
    state.className = event.target.value;
    renderTable();
  });
  document.getElementById("status-filter")?.addEventListener("change", (event) => {
    state.status = event.target.value;
    renderTable();
  });
  document.getElementById("students-body")?.addEventListener("click", (event) => {
    const button = event.target.closest("[data-view]");
    if (button) openProfile(button.dataset.view);
  });
  document.getElementById("add-student")?.addEventListener("click", () => openStudentForm());
  document.getElementById("export-students")?.addEventListener("click", exportCsv);
  document.getElementById("reset-demo")?.addEventListener("click", resetDemo);
}

function init() {
  bootAdminPage({ title: "Students", subtitle: "School" }, () => {
    renderPageHeader("page-header", {
      title: "Students",
      subtitle: "School",
      description: "Register students, manage profiles and track enrolment status.",
      actions: `
        <button id="export-students" class="btn-secondary">
          <i data-lucide="download" class="w-4 h-4"></i>
          <span class="hidden sm:inline">Export</span>
        </button>
        <button id="add-student" class="btn-primary">
          <i data-lucide="plus" class="w-4 h-4"></i>
          <span>Add student</span>
        </button>`,
    });

    refresh();
    wireFilters();
  });
}

init();
