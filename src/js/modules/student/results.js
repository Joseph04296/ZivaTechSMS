import { bootStudentPage } from '../../utils/student-page.js';
import { renderSimpleTablePage, escapeHtml } from '../portal/simple-table.js';
import { STUDENT_USER } from '../../config/identity.js';
import { loadStudents } from '../../utils/student-store.js';
import { results } from '../../data/mock/results.js';

function init() {
  bootStudentPage({ title: 'Results', subtitle: 'Student' }, () => {
    const me = loadStudents().find((s) => s.id === STUDENT_USER.studentId);
    const className = me?.className || STUDENT_USER.className;
    const visible = results.filter((r) => r.status === 'Published' && r.className === className);

    renderSimpleTablePage({
      title: 'My results',
      description: 'Published class result summaries.',
      note: `Published results for ${className} (demo view)`,
      stats: [
        { label: 'Published', value: String(visible.length), icon: 'award', tone: 'emerald' },
        { label: 'My class', value: className, icon: 'book-open', tone: 'brand' },
      ],
      columns: [
        { key: 'exam', label: 'Examination' },
        { key: 'className', label: 'Class' },
        { key: 'term', label: 'Term' },
        { key: 'average', label: 'Average', align: 'right' },
        { key: 'passRate', label: 'Pass rate', align: 'right' },
      ],
      rows: visible.map((r) => ({
        exam: `<span class="font-medium text-ink-900">${escapeHtml(r.exam)}</span>`,
        className: escapeHtml(r.className),
        term: escapeHtml(r.term),
        average: escapeHtml(r.average),
        passRate: `<span class="badge-green">${escapeHtml(r.passRate)}</span>`,
      })),
    });
  });
}

init();
