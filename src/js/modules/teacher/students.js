import { bootTeacherPage } from '../../utils/teacher-page.js';
import { renderSimpleTablePage, escapeHtml } from './shared.js';
import { loadStudents } from '../../utils/student-store.js';
import { getQueryParam } from '../../utils/query.js';

const ASSIGNED_CLASSES = ['Form 4A', 'Form 3A'];

function init() {
  bootTeacherPage({ title: 'My Students', subtitle: 'Teacher' }, () => {
    const query = getQueryParam('q');
    const term = query.toLowerCase();
    const myStudents = loadStudents().filter((s) => ASSIGNED_CLASSES.includes(s.className));
    const visible = term
      ? myStudents.filter((s) => [s.name, s.id, s.className, s.guardian].some((v) => String(v || '').toLowerCase().includes(term)))
      : myStudents;

    renderSimpleTablePage({
      title: 'My students',
      description: 'Students in your assigned classes.',
      note: query ? `Filtered by "${query}" · Assigned classes only: Form 4A, Form 3A` : 'Assigned classes only: Form 4A, Form 3A',
      actions: query ? '<a href="/teacher/students.html" class="text-xs font-medium text-brand-700 hover:text-brand-800">Clear filter</a>' : '',
      stats: [
        { label: 'My students', value: String(visible.length), icon: 'graduation-cap', tone: 'brand' },
        { label: 'Active', value: String(visible.filter((s) => s.status === 'Active').length), icon: 'check-circle', tone: 'emerald' },
        { label: 'Classes', value: String(ASSIGNED_CLASSES.length), icon: 'book-open', tone: 'sky' },
      ],
      columns: [
        { key: 'name', label: 'Student' },
        { key: 'id', label: 'Admission no.' },
        { key: 'className', label: 'Class' },
        { key: 'guardian', label: 'Guardian' },
        { key: 'status', label: 'Status' },
      ],
      rows: visible.map((s) => ({
        name: `<div class="font-medium text-ink-900">${escapeHtml(s.name)}</div><div class="text-xs text-ink-400">${escapeHtml(s.gender === 'F' ? 'Female' : 'Male')}</div>`,
        id: `<span class="font-mono text-xs text-ink-600">${escapeHtml(s.id)}</span>`,
        className: escapeHtml(s.className),
        guardian: escapeHtml(s.guardian),
        status: s.status === 'Active' ? '<span class="badge-green">Active</span>' : '<span class="badge-gray">Inactive</span>',
      })),
    });
  });
}

init();
