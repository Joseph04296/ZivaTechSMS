import { bootHeadteacherPage } from '../../utils/headteacher-page.js';
import { renderSimpleTablePage, escapeHtml } from './shared.js';
import { attendance } from '../../data/mock/attendance.js';

function init() {
  bootHeadteacherPage({ title: 'Attendance', subtitle: 'Headteacher' }, () => {
    const present = attendance.reduce((s, r) => s + (r.present || 0), 0);
    const absent = attendance.reduce((s, r) => s + (r.absent || 0), 0);
    renderSimpleTablePage({
      title: 'Attendance',
      description: 'Monitor daily attendance records across classes.',
      note: 'Monitoring view for headteacher oversight',
      stats: [
        { label: 'Records', value: String(attendance.length), icon: 'calendar-check', tone: 'brand' },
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
      rows: attendance.map((r) => ({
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
