import { bootTeacherPage } from '../../utils/teacher-page.js';
import { renderSimpleTablePage, escapeHtml } from './shared.js';
import { results } from '../../data/mock/results.js';

const ASSIGNED_CLASSES = ['Form 4A', 'Form 3A'];

function init() {
  bootTeacherPage({ title: 'Results', subtitle: 'Teacher' }, () => {
    const rows = results.filter((r) => ASSIGNED_CLASSES.includes(r.className));
    renderSimpleTablePage({
      title: 'Results',
      description: 'Results and performance summaries for your classes.',
      note: 'Assigned classes only; teachers enter marks but do not publish reports',
      stats: [
        { label: 'Result sets', value: String(rows.length), icon: 'award', tone: 'brand' },
        { label: 'Published', value: String(rows.filter((r) => r.status === 'Published').length), icon: 'check-circle', tone: 'emerald' },
      ],
      columns: [
        { key: 'className', label: 'Class' },
        { key: 'exam', label: 'Exam' },
        { key: 'term', label: 'Term' },
        { key: 'average', label: 'Average', align: 'right' },
        { key: 'passRate', label: 'Pass rate', align: 'right' },
        { key: 'status', label: 'Status' },
      ],
      rows: rows.map((r) => ({
        className: `<span class="font-medium text-ink-900">${escapeHtml(r.className)}</span>`,
        exam: escapeHtml(r.exam),
        term: escapeHtml(r.term || ''),
        average: escapeHtml(r.average || ''),
        passRate: escapeHtml(r.passRate || ''),
        status: r.status === 'Published' ? '<span class="badge-green">Published</span>' : `<span class="badge-amber">${escapeHtml(r.status || 'Pending')}</span>`,
      })),
    });
  });
}

init();
