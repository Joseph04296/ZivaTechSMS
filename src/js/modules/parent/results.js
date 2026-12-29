import { bootParentPage } from '../../utils/parent-page.js';
import { renderSimpleTablePage, escapeHtml } from '../portal/simple-table.js';
import { PARENT_USER } from '../../config/identity.js';
import { loadStudents } from '../../utils/student-store.js';
import { results } from '../../data/mock/results.js';

function init() {
  bootParentPage({ title: 'Results', subtitle: 'Parent/Guardian' }, () => {
    const children = loadStudents().filter((s) => s.guardian === PARENT_USER.name);
    const childClasses = [...new Set(children.map((s) => s.className))];
    const visible = results.filter((r) => r.status === 'Published' && childClasses.includes(r.className));

    renderSimpleTablePage({
      title: 'Published results',
      description: 'Class result summaries for your children.',
      note: `Published results for ${childClasses.join(', ') || 'no assigned classes'} (demo view)`,
      stats: [
        { label: 'Published', value: String(visible.length), icon: 'award', tone: 'emerald' },
        { label: 'Child classes', value: String(childClasses.length), icon: 'book-open', tone: 'brand' },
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
