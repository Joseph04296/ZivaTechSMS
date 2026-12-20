import { renderSimplePage } from '../shared/simple-page.js';
import { monitoringRows, ATTENDANCE_STATUSES } from '../../utils/attendance-store.js';

function esc(value) {
  return String(value ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#039;');
}

const rows = monitoringRows();
const totals = rows.reduce((result, row) => {
  ATTENDANCE_STATUSES.forEach((status) => {
    const key = status.toLowerCase();
    result[key] += Number(row[key]) || 0;
  });
  return result;
}, { present: 0, absent: 0, late: 0, excused: 0 });

const teacherRegisters = rows.filter((row) => row.source === 'Teacher register').length;

renderSimplePage({
  title: 'Attendance',
  subtitle: 'Academic Operations',
  description: 'Daily attendance records reported by teachers across classes.',
  cards: [
    { label: 'Records', value: String(rows.length), icon: 'calendar-check', tone: 'brand' },
    { label: 'Present', value: String(totals.present), icon: 'check-circle', tone: 'emerald' },
    { label: 'Absent', value: String(totals.absent), icon: 'user-x', tone: 'amber' },
    { label: 'Teacher registers', value: String(teacherRegisters), icon: 'clipboard-list', tone: 'sky', note: 'entered by teachers' },
  ],
  columns: [
    { key: 'className', label: 'Class', render: (row) => `<span class="font-semibold text-ink-900">${esc(row.className)}</span>` },
    { key: 'date', label: 'Date' },
    { key: 'present', label: 'Present' },
    { key: 'absent', label: 'Absent' },
    { key: 'late', label: 'Late' },
    { key: 'excused', label: 'Excused' },
    { key: 'recordedBy', label: 'Recorded by' },
    { key: 'source', label: 'Source', render: (row) => row.source === 'Teacher register'
      ? '<span class="badge-green">Teacher register</span>'
      : '<span class="badge-gray">Demo baseline</span>' },
  ],
  rows,
});
