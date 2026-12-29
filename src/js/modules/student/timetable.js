import { bootStudentPage } from '../../utils/student-page.js';
import { renderSimpleTablePage, escapeHtml } from '../portal/simple-table.js';
import { STUDENT_USER } from '../../config/identity.js';
import { loadStudents } from '../../utils/student-store.js';
import { timetable } from '../../data/mock/timetable.js';

function init() {
  bootStudentPage({ title: 'My Timetable', subtitle: 'Student' }, () => {
    const me = loadStudents().find((s) => s.id === STUDENT_USER.studentId);
    const className = me?.className || STUDENT_USER.className;
    const visible = timetable.filter((t) => t.className === className);

    renderSimpleTablePage({
      title: 'My timetable',
      description: 'Your weekly lesson schedule.',
      note: `${className} · read-only view (demo view)`,
      stats: [
        { label: 'Class periods', value: String(visible.length), icon: 'clock', tone: 'brand' },
        { label: 'My class', value: className, icon: 'book-open', tone: 'sky' },
      ],
      columns: [
        { key: 'day', label: 'Day' },
        { key: 'period', label: 'Time' },
        { key: 'subject', label: 'Subject' },
        { key: 'teacher', label: 'Teacher' },
        { key: 'room', label: 'Room' },
      ],
      rows: visible.map((t) => ({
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
