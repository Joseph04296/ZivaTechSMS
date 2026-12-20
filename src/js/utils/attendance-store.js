import { attendance as mockAttendance } from '../data/mock/attendance.js';
import { formatDate } from './dates.js';

const STORAGE_KEY = 'ziva_attendance_demo_v1';

export const ATTENDANCE_STATUSES = ['Present', 'Absent', 'Late', 'Excused'];

const validStatus = (status) => ATTENDANCE_STATUSES.includes(status);

export function todayISO() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${month}-${day}`;
}

function normalize(raw) {
  if (!raw || !raw.className || !raw.date) return null;
  const entries = {};
  Object.entries(raw.entries || {}).forEach(([studentId, status]) => {
    if (validStatus(status)) entries[studentId] = status;
  });
  return {
    id: `${raw.className}-${raw.date}`,
    className: String(raw.className),
    date: String(raw.date),
    entries,
    recordedBy: String(raw.recordedBy || ''),
    updatedAt: String(raw.updatedAt || new Date().toISOString()),
  };
}

export function loadRegisters() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return [];
    const parsed = JSON.parse(saved);
    if (!Array.isArray(parsed)) return [];
    return parsed.map(normalize).filter(Boolean);
  } catch {
    return [];
  }
}

function persist(registers) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(registers));
  } catch {
    // Demo persistence is optional; the current page still works.
  }
}

export function getRegister(className, date) {
  return loadRegisters().find((record) => record.className === className && record.date === date) || null;
}

/** Save one class register; updating an existing class/date replaces it. */
export function saveRegister({ className, date, entries, recordedBy }) {
  if (!className || !date) return null;
  const register = normalize({
    className,
    date,
    entries,
    recordedBy,
    updatedAt: new Date().toISOString(),
  });
  if (!register) return null;

  const registers = loadRegisters().filter((record) => !(record.className === className && record.date === date));
  registers.unshift(register);
  persist(registers);
  return register;
}

export function deleteRegister(className, date) {
  persist(loadRegisters().filter((record) => !(record.className === className && record.date === date)));
}

function countEntries(entries) {
  return ATTENDANCE_STATUSES.reduce((counts, status) => {
    counts[status.toLowerCase()] = Object.values(entries || {}).filter((value) => value === status).length;
    return counts;
  }, {});
}

export function summarizeRegister(register) {
  const counts = countEntries(register?.entries);
  const total = Object.keys(register?.entries || {}).length;
  const counted = total - counts.excused;
  const attended = counts.present + counts.late;
  return {
    ...counts,
    total,
    rate: counted ? Math.round((attended / counted) * 1000) / 10 : 0,
  };
}

export function toMonitoringRows(registers = loadRegisters()) {
  return registers.map((register) => {
    const summary = summarizeRegister(register);
    return {
      className: register.className,
      date: formatDate(`${register.date}T00:00:00`),
      present: summary.present,
      absent: summary.absent,
      late: summary.late,
      excused: summary.excused,
      total: summary.total,
      rate: `${summary.rate}%`,
      recordedBy: register.recordedBy,
      source: 'Teacher register',
      icon: 'user-check',
    };
  });
}

/** Teacher-entered registers first, then the original demo baseline rows. */
export function monitoringRows() {
  return [
    ...toMonitoringRows(),
    ...mockAttendance.map((row) => ({
      ...row,
      excused: row.excused ?? 0,
      source: 'Demo baseline',
    })),
  ];
}
