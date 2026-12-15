import { bootHeadteacherPage } from '../../utils/headteacher-page.js';
import { renderSimpleTablePage, escapeHtml } from './shared.js';
import { staff } from '../../data/mock/staff.js';

function init() {
  bootHeadteacherPage({ title: 'Staff', subtitle: 'Headteacher' }, () => {
    const teachers = staff.filter((s) => (s.role || '').toLowerCase().includes('teacher')).length;
    renderSimpleTablePage({
      title: 'Staff',
      description: 'View staff records and role assignments.',
      note: 'Read-only view for headteacher oversight',
      stats: [
        { label: 'Staff members', value: String(staff.length), icon: 'briefcase', tone: 'brand' },
        { label: 'Teachers', value: String(teachers), icon: 'book-open', tone: 'emerald' },
      ],
      columns: [
        { key: 'name', label: 'Name' },
        { key: 'role', label: 'Role' },
        { key: 'department', label: 'Department' },
        { key: 'phone', label: 'Phone' },
        { key: 'status', label: 'Status' },
      ],
      rows: staff.map((s) => ({
        name: `<div class="font-medium text-ink-900">${escapeHtml(s.name)}</div><div class="text-xs text-ink-400">${escapeHtml(s.email || '')}</div>`,
        role: escapeHtml(s.role || ''),
        department: escapeHtml(s.department || s.subjects || ''),
        phone: escapeHtml(s.phone || ''),
        status: s.status === 'Active' ? '<span class="badge-green">Active</span>' : `<span class="badge-gray">${escapeHtml(s.status || 'Active')}</span>`,
      })),
    });
  });
}

init();
