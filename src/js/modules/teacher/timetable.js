import { bootTeacherPage } from '../../utils/teacher-page.js';
import { renderSimpleTablePage, escapeHtml } from './shared.js';
import { timetable } from '../../data/mock/timetable.js';
import { TEACHER_USER } from '../../config/identity.js';

function init() {
  bootTeacherPage({ title: 'My Timetable', subtitle: 'Teacher' }, () => {
    const rows = timetable.filter((t) => t.teacher === TEACHER_USER.name || ['Form 4A', 'Form 3A'].includes(t.className));
    renderSimpleTablePage({
      title: 'My timetable',
      description: 'Your lesson schedule and class allocations.',
      note: 'Showing lessons for assigned classes/teacher',
      stats: [
        { label: 'Lessons', value: String(rows.length), icon: 'clock', tone: 'brand' },
        { label: 'Classes', value: String(new Set(rows.map((r) => r.className)).size), icon: 'book-open', tone: 'emerald' },
      ],
      columns: [
        { key: 'day', label: 'Day' },
        { key: 'time', label: 'Time' },
        { key: 'className', label: 'Class' },
        { key: 'subject', label: 'Subject' },
        { key: 'teacher', label: 'Teacher' },
      ],
      rows: rows.map((t) => ({
        day: escapeHtml(t.day || ''),
        time: escapeHtml(t.time || t.period || ''),
        className: escapeHtml(t.className || ''),
        subject: `<span class="font-medium text-ink-900">${escapeHtml(t.subject || '')}</span>`,
        teacher: escapeHtml(t.teacher || ''),
      })),
    });
  });
}

init();
