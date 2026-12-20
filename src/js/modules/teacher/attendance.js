import { bootTeacherPage } from '../../utils/teacher-page.js';
import { renderPageHeader } from '../../components/page-header.js';
import { renderStatCards } from '../../components/stat-card.js';
import { showModal } from '../../components/modal.js';
import { showToast } from '../../components/notifications.js';
import { initIcons } from '../../utils/icons.js';
import { escapeHtml } from './shared.js';
import { TEACHER_USER } from '../../config/identity.js';
import { getSession } from '../../utils/session.js';
import { activeStudentsForClass, classNamesWithStudents } from '../../utils/student-store.js';
import {
  ATTENDANCE_STATUSES,
  todayISO,
  loadRegisters,
  getRegister,
  saveRegister,
  deleteRegister,
  summarizeRegister,
  toMonitoringRows,
} from '../../utils/attendance-store.js';

const ASSIGNED_CLASSES = ['Form 4A', 'Form 3A'];
let selectedClass = ASSIGNED_CLASSES[0];
let selectedDate = todayISO();

function assignedClasses() {
  const available = classNamesWithStudents();
  const configured = ASSIGNED_CLASSES.filter((name) => available.includes(name));
  return configured.length ? configured : ASSIGNED_CLASSES;
}

function recordedBy() {
  const session = getSession();
  return session?.name || TEACHER_USER.name;
}

function statusBadge(status) {
  if (status === 'Present') return '<span class="badge-green">Present</span>';
  if (status === 'Absent') return '<span class="badge-red">Absent</span>';
  if (status === 'Late') return '<span class="badge-amber">Late</span>';
  return '<span class="badge-gray">Excused</span>';
}

function formatSaved(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString('en-GB', {
    day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
  });
}

function aggregate(registers) {
  return registers.reduce((totals, register) => {
    const summary = summarizeRegister(register);
    ATTENDANCE_STATUSES.forEach((status) => {
      totals[status.toLowerCase()] += summary[status.toLowerCase()];
    });
    totals.total += summary.total;
    return totals;
  }, { present: 0, absent: 0, late: 0, excused: 0, total: 0 });
}

function renderStats() {
  const registers = loadRegisters();
  const today = registers.filter((record) => record.date === selectedDate && ASSIGNED_CLASSES.includes(record.className));
  const totals = aggregate(today);
  const counted = totals.total - totals.excused;
  const rate = counted ? Math.round(((totals.present + totals.late) / counted) * 1000) / 10 : 0;

  renderStatCards('stat-cards', [
    { label: 'Registers saved', value: String(registers.length), icon: 'clipboard-list', tone: 'brand', note: 'all dates' },
    { label: 'Marked today', value: String(totals.total), icon: 'user-check', tone: 'sky', note: selectedDate },
    { label: 'Absent today', value: String(totals.absent), icon: 'user-x', tone: 'amber', note: 'assigned classes' },
    { label: 'Attendance rate', value: `${rate}%`, icon: 'check-circle', tone: 'emerald', note: 'today' },
  ]);
}

function registerRows() {
  const students = activeStudentsForClass(selectedClass);
  if (!students.length) {
    return `
      <tr>
        <td colspan="4" class="px-4 py-10 text-center text-sm text-ink-400">
          No active students are registered in ${escapeHtml(selectedClass)}. Ask the School Administrator to add learners in Admin → Students.
        </td>
      </tr>`;
  }

  const existing = getRegister(selectedClass, selectedDate);
  return students.map((student, index) => {
    const current = existing?.entries?.[student.id] || 'Present';
    return `
      <tr>
        <td class="text-ink-400">${index + 1}</td>
        <td>
          <p class="font-medium text-ink-900">${escapeHtml(student.name)}</p>
          <p class="text-xs text-ink-400 mt-0.5">${student.gender === 'F' ? 'Female' : 'Male'} · ${escapeHtml(student.stream)}</p>
        </td>
        <td class="font-mono text-xs text-ink-500">${escapeHtml(student.id)}</td>
        <td>
          <select class="input py-2" data-status-select="${escapeHtml(student.id)}" aria-label="Attendance for ${escapeHtml(student.name)}">
            ${ATTENDANCE_STATUSES.map((status) => `
              <option value="${status}"${status === current ? ' selected' : ''}>${status}</option>`).join('')}
          </select>
        </td>
      </tr>`;
  }).join('');
}

function summaryMarkup() {
  const counts = readSelections();
  return `
    <span class="badge-green">Present ${counts.present}</span>
    <span class="badge-red">Absent ${counts.absent}</span>
    <span class="badge-amber">Late ${counts.late}</span>
    <span class="badge-gray">Excused ${counts.excused}</span>
    <span class="badge-brand">Total ${counts.total}</span>`;
}

function readSelections() {
  const entries = {};
  document.querySelectorAll('[data-status-select]').forEach((select) => {
    entries[select.dataset.statusSelect] = select.value;
  });
  return { entries, ...summarizeRegister({ entries }) };
}

function renderSavedRegisters() {
  const registers = toMonitoringRows(loadRegisters().filter((record) => ASSIGNED_CLASSES.includes(record.className)));
  return registers.length
    ? registers.map((row) => `
        <tr>
          <td class="font-medium text-ink-900">${escapeHtml(row.className)}</td>
          <td>${escapeHtml(row.date)}</td>
          <td class="text-emerald-700 font-semibold">${row.present}</td>
          <td class="text-rose-700 font-semibold">${row.absent}</td>
          <td class="text-amber-700 font-semibold">${row.late}</td>
          <td>${row.excused}</td>
          <td class="font-semibold text-ink-900">${row.rate}</td>
          <td>${escapeHtml(row.recordedBy)}</td>
        </tr>`).join('')
    : '<tr><td colspan="8" class="px-4 py-10 text-center text-sm text-ink-400">No registers saved yet.</td></tr>';
}

function render() {
  renderStats();

  const mount = document.getElementById('page-content');
  if (!mount) return;

  const classes = assignedClasses();
  if (!classes.includes(selectedClass)) selectedClass = classes[0];
  const existing = getRegister(selectedClass, selectedDate);

  mount.innerHTML = `
    <div class="card p-5 mb-6">
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
        <div>
          <label class="label" for="register-class">Assigned class</label>
          <select id="register-class" class="input">
            ${classes.map((name) => `<option value="${escapeHtml(name)}"${name === selectedClass ? ' selected' : ''}>${escapeHtml(name)}</option>`).join('')}
          </select>
        </div>
        <div>
          <label class="label" for="register-date">Date</label>
          <input id="register-date" class="input" type="date" value="${escapeHtml(selectedDate)}" />
        </div>
        <div>
          <label class="label" for="recorded-by">Recorded by</label>
          <input id="recorded-by" class="input bg-surface-muted" value="${escapeHtml(recordedBy())}" disabled />
        </div>
        <div class="flex items-end gap-2">
          <button id="load-register" class="btn-secondary flex-1 justify-center">Load register</button>
          <button id="mark-present" class="btn-secondary flex-1 justify-center">All present</button>
        </div>
      </div>
      <p class="text-xs text-ink-400 mt-3">The register uses active learners registered by the School Administrator. Saving again for the same class and date updates the record.</p>
    </div>

    <div class="card mb-6">
      <div class="px-5 sm:px-6 py-4 border-b border-surface-border flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <p class="text-sm font-semibold text-ink-900">Daily register · ${escapeHtml(selectedClass)}</p>
          <p class="text-xs text-ink-400 mt-0.5">
            ${existing
              ? `Saved ${escapeHtml(formatSaved(existing.updatedAt))} by ${escapeHtml(existing.recordedBy || recordedBy())}`
              : 'Not saved yet for this class and date'}
          </p>
        </div>
        <div id="register-summary" class="flex flex-wrap items-center gap-2">${summaryMarkup()}</div>
      </div>
      <div class="table-wrap">
        <table class="table">
          <thead>
            <tr><th class="w-12">No.</th><th>Student</th><th>Admission no.</th><th class="w-48">Status</th></tr>
          </thead>
          <tbody id="register-body">${registerRows()}</tbody>
        </table>
      </div>
      <div class="px-5 sm:px-6 py-4 border-t border-surface-border flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <p class="text-xs text-ink-400">Choose Present, Absent, Late or Excused for every learner before saving.</p>
        <div class="flex items-center gap-2">
          <button id="clear-register" class="btn-ghost"${existing ? '' : ' disabled'}>Clear saved register</button>
          <button id="save-register" class="btn-primary"><i data-lucide="save" class="w-4 h-4"></i><span>Save register</span></button>
        </div>
      </div>
    </div>

    <div class="card">
      <div class="px-5 sm:px-6 py-4 border-b border-surface-border">
        <p class="text-sm font-semibold text-ink-900">Saved registers</p>
        <p class="text-xs text-ink-400 mt-0.5">Teacher-entered summaries available to Admin and Headteacher monitoring views.</p>
      </div>
      <div class="table-wrap">
        <table class="table">
          <thead>
            <tr><th>Class</th><th>Date</th><th class="text-right">Present</th><th class="text-right">Absent</th><th class="text-right">Late</th><th class="text-right">Excused</th><th class="text-right">Rate</th><th>Recorded by</th></tr>
          </thead>
          <tbody>${renderSavedRegisters()}</tbody>
        </table>
      </div>
    </div>`;

  bindEvents();
  initIcons(mount);
}

function refreshSummary() {
  const summary = document.getElementById('register-summary');
  if (summary) summary.innerHTML = summaryMarkup();
}

function bindEvents() {
  document.getElementById('register-class')?.addEventListener('change', (event) => {
    selectedClass = event.target.value;
    render();
  });
  document.getElementById('register-date')?.addEventListener('change', (event) => {
    selectedDate = event.target.value || todayISO();
    render();
  });
  document.getElementById('load-register')?.addEventListener('click', render);
  document.getElementById('mark-present')?.addEventListener('click', () => {
    document.querySelectorAll('[data-status-select]').forEach((select) => { select.value = 'Present'; });
    refreshSummary();
    showToast('All learners marked Present. Save the register to keep the changes.', 'info');
  });
  document.querySelectorAll('[data-status-select]').forEach((select) => {
    select.addEventListener('change', refreshSummary);
  });

  document.getElementById('save-register')?.addEventListener('click', () => {
    const { entries, total } = readSelections();
    if (!total) {
      showToast('No active students are available in this class.', 'error');
      return;
    }
    saveRegister({ className: selectedClass, date: selectedDate, entries, recordedBy: recordedBy() });
    showToast(`${selectedClass} register saved for ${selectedDate}.`, 'success');
    render();
  });

  document.getElementById('clear-register')?.addEventListener('click', () => {
    showModal({
      title: 'Clear saved register?',
      body: `<p>This removes the saved ${escapeHtml(selectedClass)} register for ${escapeHtml(selectedDate)}. The class list stays unchanged.</p>`,
      confirmText: 'Clear register',
      onConfirm: () => {
        deleteRegister(selectedClass, selectedDate);
        render();
        showToast('Saved register cleared.', 'info');
      },
    });
  });
}

function init() {
  bootTeacherPage({ title: 'Attendance', subtitle: 'Teacher' }, () => {
    renderPageHeader('page-header', {
      title: 'Attendance register',
      subtitle: 'Teacher',
      description: 'Mark daily attendance for your assigned classes and keep one register per class and date.',
    });
    render();
  });
}

init();
