import { bootParentPage } from '../../utils/parent-page.js';
import { renderSimpleTablePage, escapeHtml } from '../portal/simple-table.js';
import { PARENT_USER } from '../../config/identity.js';
import { loadStudents } from '../../utils/student-store.js';
import { timetable } from '../../data/mock/timetable.js';

function init() {
  bootParentPage({ title: 'Timetable', subtitle: 'Parent/Guardian' }, () => {
    const children = loadStudents().filter((s) => s.guardian === PARENT_USER.name);
    const childClasses = [...new Set(children.map((s) => s.className))];
    const visible = timetable.filter((t) => childClasses.includes(t.className));

    renderSimpleTablePage({
      title: 'Class timetable',
      description: 'Weekly lesson schedule for your children’s classes.',
      note: `${childClasses.join(', ') || 'No classes'} · read-only view (demo view)`,
      stats: [
        { label: 'Class periods', value: String(visible.length), icon: 'clock', tone: 'brand' },
        { label: 'Children', value: String(children.length), icon: 'users', tone: 'sky' },
      ],
      columns: [
        { key: 'className', label: 'Class' },
        { key: 'day', label: 'Day' },
        { key: 'period', label: 'Time' },
        { key: 'subject', label: 'Subject' },
        { key: 'teacher', label: 'Teacher' },
        { key: 'room', label: 'Room' },
      ],
      rows: visible.map((t) => ({
        className: escapeHtml(t.className),
        day: `<span class="font-medium text-ink-900">${escapeHtml(t.day)}</span>`,
        period: escapeHtml(t.period),
        subject: escapeHtml(t.subject),
        teacher: escapeHtml(t.teacher),
        room: escapeHtml(t.room),
      })),
    });
  });
}

init();
