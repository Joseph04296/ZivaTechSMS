import { bootTeacherPage } from '../../utils/teacher-page.js';
import { renderSimpleTablePage, escapeHtml } from './shared.js';
import { examinations } from '../../data/mock/examinations.js';

function init() {
  bootTeacherPage({ title: 'Examinations', subtitle: 'Teacher' }, () => {
    renderSimpleTablePage({
      title: 'Examinations',
      description: 'Examination schedule and mark-entry status for your subjects.',
      note: 'Mark entry can be added as a dedicated workflow next',
      stats: [
        { label: 'Exams', value: String(examinations.length), icon: 'file-text', tone: 'brand' },
        { label: 'Open', value: String(examinations.filter((e) => e.status !== 'Completed').length), icon: 'clock', tone: 'amber' },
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
        status: `<span class="badge-brand">${escapeHtml(e.status || 'Scheduled')}</span>`,
      })),
    });
  });
}

init();
