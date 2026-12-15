import { bootHeadteacherPage } from '../../utils/headteacher-page.js';
import { renderSimpleTablePage, escapeHtml } from './shared.js';
import { timetable } from '../../data/mock/timetable.js';

function init() {
  bootHeadteacherPage({ title: 'Timetable', subtitle: 'Headteacher' }, () => {
    renderSimpleTablePage({
      title: 'Timetable',
      description: 'Review lesson allocations and weekly schedules.',
      note: 'Read-only view for headteacher oversight',
      stats: [
        { label: 'Lessons', value: String(timetable.length), icon: 'clock', tone: 'brand' },
        { label: 'Classes', value: String(new Set(timetable.map((t) => t.className)).size), icon: 'book-open', tone: 'emerald' },
      ],
      columns: [
        { key: 'day', label: 'Day' },
        { key: 'time', label: 'Time' },
        { key: 'className', label: 'Class' },
        { key: 'subject', label: 'Subject' },
        { key: 'teacher', label: 'Teacher' },
      ],
      rows: timetable.map((t) => ({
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
