import { bootHeadteacherPage } from '../../utils/headteacher-page.js';
import { renderSimpleTablePage, escapeHtml } from './shared.js';
import { results } from '../../data/mock/results.js';

function init() {
  bootHeadteacherPage({ title: 'Results', subtitle: 'Headteacher' }, () => {
    const published = results.filter((r) => r.status === 'Published').length;
    renderSimpleTablePage({
      title: 'Results',
      description: 'Review class performance and published report summaries.',
      note: 'Review/approval view for headteacher',
      stats: [
        { label: 'Result sets', value: String(results.length), icon: 'award', tone: 'brand' },
        { label: 'Published', value: String(published), icon: 'check-circle', tone: 'emerald' },
        { label: 'Pending', value: String(results.length - published), icon: 'clock', tone: 'amber' },
      ],
      columns: [
        { key: 'className', label: 'Class' },
        { key: 'exam', label: 'Exam' },
        { key: 'term', label: 'Term' },
        { key: 'average', label: 'Average', align: 'right' },
        { key: 'passRate', label: 'Pass rate', align: 'right' },
        { key: 'status', label: 'Status' },
      ],
      rows: results.map((r) => ({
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
