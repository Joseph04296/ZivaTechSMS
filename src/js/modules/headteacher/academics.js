import { bootHeadteacherPage } from '../../utils/headteacher-page.js';
import { renderSimpleTablePage, escapeHtml } from './shared.js';
import { classes, subjects } from '../../data/mock/school.js';

function init() {
  bootHeadteacherPage({ title: 'Classes & Subjects', subtitle: 'Headteacher' }, () => {
    renderSimpleTablePage({
      title: 'Classes & Subjects',
      description: 'Review class structure and subject offerings.',
      note: 'Read-only view for headteacher oversight',
      stats: [
        { label: 'Classes', value: String(classes.length), icon: 'book-open', tone: 'brand' },
        { label: 'Subjects', value: String(subjects.length), icon: 'file-text', tone: 'emerald' },
      ],
      columns: [
        { key: 'name', label: 'Class' },
        { key: 'stream', label: 'Stream' },
        { key: 'teacher', label: 'Class teacher' },
        { key: 'capacity', label: 'Capacity', align: 'right' },
      ],
      rows: classes.map((c) => ({
        name: `<span class="font-medium text-ink-900">${escapeHtml(c.name)}</span>`,
        stream: escapeHtml(c.stream || ''),
        teacher: escapeHtml(c.classTeacher || ''),
        capacity: String(c.capacity || ''),
      })),
    });
  });
}

init();
