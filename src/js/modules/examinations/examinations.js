import { renderSimplePage } from '../shared/simple-page.js';
import { examinations, examinationStats } from '../../data/mock/examinations.js';

const badge = (status) => {
  if (status === 'Completed') return '<span class="badge-green">Completed</span>';
  if (status === 'Scheduled') return '<span class="badge-brand">Scheduled</span>';
  return `<span class="badge-amber">${status}</span>`;
};

renderSimplePage({
  title: 'Examinations',
  subtitle: 'Academic Operations',
  description: 'Examination scheduling and mark entry.',
  cards: examinationStats,
  columns: [
    { key: 'name', label: 'Examination', render: (r) => `<span class="font-semibold text-ink-900">${r.name}</span>` },
    { key: 'term', label: 'Term' },
    { key: 'classes', label: 'Classes' },
    { key: 'startDate', label: 'Start date' },
    { key: 'status', label: 'Status', render: (r) => badge(r.status) },
  ],
  rows: examinations,
});
