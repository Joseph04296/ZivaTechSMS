import { bootTeacherPage } from '../../utils/teacher-page.js';
import { renderSimpleTablePage, escapeHtml } from './shared.js';
import { classes, subjects } from '../../data/mock/school.js';

const ASSIGNED_CLASSES = ['Form 4A', 'Form 3A'];

function init() {
  bootTeacherPage({ title: 'Classes & Subjects', subtitle: 'Teacher' }, () => {
    const myClasses = classes.filter((c) => ASSIGNED_CLASSES.includes(c.name));
    renderSimpleTablePage({
      title: 'Classes & subjects',
      description: 'Your assigned classes and school subject list.',
      note: 'Assigned classes highlighted by your teaching load',
      stats: [
        { label: 'Assigned classes', value: String(myClasses.length), icon: 'book-open', tone: 'brand' },
        { label: 'Subjects', value: String(subjects.length), icon: 'file-text', tone: 'emerald' },
      ],
      columns: [
        { key: 'name', label: 'Class' },
        { key: 'stream', label: 'Stream' },
        { key: 'teacher', label: 'Class teacher' },
        { key: 'capacity', label: 'Capacity', align: 'right' },
      ],
      rows: myClasses.map((c) => ({
        name: `<span class="font-medium text-ink-900">${escapeHtml(c.name)}</span>`,
        stream: escapeHtml(c.stream || ''),
        teacher: escapeHtml(c.classTeacher || ''),
        capacity: String(c.capacity || ''),
      })),
    });
  });
}

init();
