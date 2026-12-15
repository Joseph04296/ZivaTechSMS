import { bootHeadteacherPage } from '../../utils/headteacher-page.js';
import { renderSimpleTablePage, escapeHtml } from './shared.js';
import { students } from '../../data/mock/students.js';
import { formatMWK } from '../../utils/currency.js';

function init() {
  bootHeadteacherPage({ title: 'Students', subtitle: 'Headteacher' }, () => {
    const active = students.filter((s) => s.status === 'Active').length;
    const owing = students.filter((s) => (s.feesBalance || 0) > 0).length;
    renderSimpleTablePage({
      title: 'Students',
      description: 'View student records, class placement and enrolment status.',
      note: 'Read-only view for headteacher oversight',
      stats: [
        { label: 'Total students', value: String(students.length), icon: 'graduation-cap', tone: 'brand' },
        { label: 'Active', value: String(active), icon: 'check-circle', tone: 'emerald' },
        { label: 'With fees balance', value: String(owing), icon: 'wallet', tone: 'amber' },
        { label: 'Classes', value: String(new Set(students.map((s) => s.className)).size), icon: 'book-open', tone: 'sky' },
      ],
      columns: [
        { key: 'name', label: 'Student' },
        { key: 'id', label: 'Admission no.' },
        { key: 'className', label: 'Class' },
        { key: 'guardian', label: 'Guardian' },
        { key: 'status', label: 'Status' },
      ],
      rows: students.map((s) => ({
        name: `<div class="font-medium text-ink-900">${escapeHtml(s.name)}</div><div class="text-xs text-ink-400">${escapeHtml(s.gender === 'F' ? 'Female' : 'Male')} · ${escapeHtml(s.stream || '')}</div>`,
        id: `<span class="font-mono text-xs text-ink-600">${escapeHtml(s.id)}</span>`,
        className: escapeHtml(s.className),
        guardian: `<div>${escapeHtml(s.guardian)}</div><div class="text-xs text-ink-400">${escapeHtml(s.guardianPhone || '')}</div>`,
        status: s.status === 'Active' ? '<span class="badge-green">Active</span>' : '<span class="badge-gray">Inactive</span>',
      })),
    });
  });
}

init();
