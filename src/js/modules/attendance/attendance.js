import { renderSimplePage } from '../shared/simple-page.js';
import { attendance, attendanceStats } from '../../data/mock/attendance.js';

renderSimplePage({
  title: 'Attendance',
  subtitle: 'Academic Operations',
  description: 'Daily attendance records by class.',
  cards: attendanceStats,
  columns: [
    { key: 'className', label: 'Class', render: (r) => `<span class="font-semibold text-ink-900">${r.className}</span>` },
    { key: 'date', label: 'Date' },
    { key: 'present', label: 'Present' },
    { key: 'absent', label: 'Absent' },
    { key: 'late', label: 'Late' },
    { key: 'recordedBy', label: 'Recorded by' },
  ],
  rows: attendance,
});
