import { bootHeadteacherPage } from '../../utils/headteacher-page.js';
import { renderSimpleTablePage, escapeHtml } from './shared.js';
import { examinations } from '../../data/mock/examinations.js';

function init() {
  bootHeadteacherPage({ title: 'Examinations', subtitle: 'Headteacher' }, () => {
    renderSimpleTablePage({
      title: 'Examinations',
      description: 'Review examination schedules and mark-entry progress.',
      note: 'Oversight view for headteacher review',
      stats: [
        { label: 'Examinations', value: String(examinations.length), icon: 'file-text', tone: 'brand' },
        { label: 'Scheduled/active', value: String(examinations.filter((e) => e.status !== 'Completed').length), icon: 'clock', tone: 'amber' },
      ],
      columns: [
        { key: 'name', label: 'Exam' },
        { key: 'classes', label: 'Classes' },
        { key: 'date', label: 'Date' },
        { key: 'status', label: 'Status' },
      ],
      rows: examinations.map((e) => ({
        name: `<span class="font-medium text-ink-900">${escapeHtml(e.name)}</span>`,
        classes: escapeHtml(e.classes || e.className || ''),
        date: escapeHtml(e.date || e.startDate || ''),
        status: e.status === 'Completed' ? '<span class="badge-green">Completed</span>' : '<span class="badge-amber">Scheduled</span>',
      })),
    });
  });
}

init();
