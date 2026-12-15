import { bootHeadteacherPage } from '../../utils/headteacher-page.js';
import { renderSimpleTablePage, escapeHtml } from './shared.js';
import { guardians } from '../../data/mock/guardians.js';

function init() {
  bootHeadteacherPage({ title: 'Guardians', subtitle: 'Headteacher' }, () => {
    renderSimpleTablePage({
      title: 'Guardians',
      description: 'View guardian contacts linked to students.',
      note: 'Read-only view for headteacher oversight',
      stats: [
        { label: 'Guardians', value: String(guardians.length), icon: 'users', tone: 'brand' },
        { label: 'Primary contacts', value: String(guardians.filter((g) => g.relationship === 'Mother' || g.relationship === 'Father').length), icon: 'user', tone: 'emerald' },
      ],
      columns: [
        { key: 'name', label: 'Guardian' },
        { key: 'relationship', label: 'Relationship' },
        { key: 'phone', label: 'Phone' },
        { key: 'students', label: 'Student(s)' },
      ],
      rows: guardians.map((g) => ({
        name: `<div class="font-medium text-ink-900">${escapeHtml(g.name)}</div><div class="text-xs text-ink-400">${escapeHtml(g.location || '')}</div>`,
        relationship: escapeHtml(g.relationship || ''),
        phone: escapeHtml(g.phone || g.guardianPhone || ''),
        students: escapeHtml(Array.isArray(g.students) ? g.students.join(', ') : (g.student || '')),
      })),
    });
  });
}

init();
