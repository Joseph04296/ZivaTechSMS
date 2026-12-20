import { bootHeadteacherPage } from '../../utils/headteacher-page.js';
import { renderSimpleTablePage, escapeHtml } from './shared.js';
import { monitoringRows, ATTENDANCE_STATUSES } from '../../utils/attendance-store.js';

function init() {
  bootHeadteacherPage({ title: 'Attendance', subtitle: 'Headteacher' }, () => {
    const rows = monitoringRows();
    const totals = rows.reduce((result, row) => {
      ATTENDANCE_STATUSES.forEach((status) => {
        const key = status.toLowerCase();
        result[key] += Number(row[key]) || 0;
      });
      return result;
    }, { present: 0, absent: 0, late: 0, excused: 0 });

    renderSimpleTablePage({
      title: 'Attendance',
      description: 'Monitor daily attendance records reported by teachers across classes.',
      note: 'Monitoring view — teachers enter the daily registers',
      stats: [
        { label: 'Records', value: String(rows.length), icon: 'calendar-check', tone: 'brand' },
        { label: 'Present', value: String(totals.present), icon: 'check-circle', tone: 'emerald' },
        { label: 'Absent', value: String(totals.absent), icon: 'user-x', tone: 'amber' },
        { label: 'Late', value: String(totals.late), icon: 'clock', tone: 'sky' },
      ],
      columns: [
        { key: 'className', label: 'Class' },
        { key: 'date', label: 'Date' },
        { key: 'present', label: 'Present', align: 'right' },
        { key: 'absent', label: 'Absent', align: 'right' },
        { key: 'late', label: 'Late', align: 'right' },
        { key: 'excused', label: 'Excused', align: 'right' },
        { key: 'recordedBy', label: 'Recorded by' },
        { key: 'source', label: 'Source' },
      ],
      rows: rows.map((row) => ({
        className: `<span class="font-medium text-ink-900">${escapeHtml(row.className)}</span>`,
        date: escapeHtml(row.date),
        present: String(row.present ?? ''),
        absent: String(row.absent ?? ''),
        late: String(row.late ?? ''),
        excused: String(row.excused ?? 0),
        recordedBy: escapeHtml(row.recordedBy || ''),
        source: row.source === 'Teacher register'
          ? '<span class="badge-green">Teacher register</span>'
          : '<span class="badge-gray">Demo baseline</span>',
      })),
    });
  });
}

init();
