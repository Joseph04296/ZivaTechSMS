import { bootHeadteacherPage } from '../../utils/headteacher-page.js';
import { renderSimpleTablePage, escapeHtml } from './shared.js';
import { loadStudents } from '../../utils/student-store.js';
import { getQueryParam } from '../../utils/query.js';

function init() {
  bootHeadteacherPage({ title: 'Students', subtitle: 'Headteacher' }, () => {
    const query = getQueryParam('q');
    const term = query.toLowerCase();
    const students = loadStudents();
    const visible = term
      ? students.filter((s) => [s.name, s.id, s.className, s.guardian].some((v) => String(v || '').toLowerCase().includes(term)))
      : students;
    const active = visible.filter((s) => s.status === 'Active').length;
    const owing = visible.filter((s) => (s.feesBalance || 0) > 0).length;

    renderSimpleTablePage({
      title: 'Students',
      description: 'View student records, class placement and enrolment status.',
      note: query ? `Filtered by "${query}" · Read-only view for headteacher oversight` : 'Read-only view for headteacher oversight',
      actions: query ? '<a href="/headteacher/students.html" class="text-xs font-medium text-brand-700 hover:text-brand-800">Clear filter</a>' : '',
      stats: [
        { label: 'Total students', value: String(visible.length), icon: 'graduation-cap', tone: 'brand' },
        { label: 'Active', value: String(active), icon: 'check-circle', tone: 'emerald' },
        { label: 'With fees balance', value: String(owing), icon: 'wallet', tone: 'amber' },
        { label: 'Classes', value: String(new Set(visible.map((s) => s.className)).size), icon: 'book-open', tone: 'sky' },
      ],
      columns: [
        { key: 'name', label: 'Student' },
        { key: 'id', label: 'Admission no.' },
        { key: 'className', label: 'Class' },
        { key: 'guardian', label: 'Guardian' },
        { key: 'status', label: 'Status' },
      ],
      rows: visible.map((s) => ({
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
