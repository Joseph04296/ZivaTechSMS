import { renderSimplePage } from '../shared/simple-page.js';
import { results, resultStats } from '../../data/mock/results.js';

renderSimplePage({
  title: 'Results',
  subtitle: 'Academic Operations',
  description: 'Grades, class performance and report cards.',
  cards: resultStats,
  columns: [
    { key: 'className', label: 'Class', render: (r) => `<span class="font-semibold text-ink-900">${r.className}</span>` },
    { key: 'exam', label: 'Examination' },
    { key: 'term', label: 'Term' },
    { key: 'average', label: 'Average' },
    { key: 'passRate', label: 'Pass rate' },
    { key: 'status', label: 'Status', render: (r) => '<span class="badge-green">Published</span>' },
  ],
  rows: results,
});
