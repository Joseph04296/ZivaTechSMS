import { bootTeacherPage } from '../../utils/teacher-page.js';
import { renderSimpleTablePage, escapeHtml } from './shared.js';
import { attendance } from '../../data/mock/attendance.js';

const ASSIGNED_CLASSES = ['Form 4A', 'Form 3A'];

function init() {
  bootTeacherPage({ title: 'Attendance', subtitle: 'Teacher' }, () => {
    const rows = attendance.filter((r) => ASSIGNED_CLASSES.includes(r.className));
    const present = rows.reduce((s, r) => s + (r.present || 0), 0);
    const absent = rows.reduce((s, r) => s + (r.absent || 0), 0);
    renderSimpleTablePage({
      title: 'Attendance',
      description: 'Mark and review attendance for your assigned classes.',
      note: 'Demo view — mark-entry workflow can be added next',
      stats: [
        { label: 'Records', value: String(rows.length), icon: 'calendar-check', tone: 'brand' },
        { label: 'Present', value: String(present), icon: 'check-circle', tone: 'emerald' },
        { label: 'Absent', value: String(absent), icon: 'user', tone: 'amber' },
      ],
      columns: [
        { key: 'className', label: 'Class' },
        { key: 'date', label: 'Date' },
        { key: 'present', label: 'Present', align: 'right' },
        { key: 'absent', label: 'Absent', align: 'right' },
        { key: 'late', label: 'Late', align: 'right' },
        { key: 'recordedBy', label: 'Recorded by' },
      ],
      rows: rows.map((r) => ({
        className: `<span class="font-medium text-ink-900">${escapeHtml(r.className)}</span>`,
        date: escapeHtml(r.date),
        present: String(r.present ?? ''),
        absent: String(r.absent ?? ''),
        late: String(r.late ?? ''),
        recordedBy: escapeHtml(r.recordedBy || ''),
      })),
    });
  });
}

init();
