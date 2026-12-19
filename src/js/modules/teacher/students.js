import { bootTeacherPage } from '../../utils/teacher-page.js';
import { renderSimpleTablePage, escapeHtml } from './shared.js';
import { students } from '../../data/mock/students.js';

const ASSIGNED_CLASSES = ['Form 4A', 'Form 3A'];

function init() {
  bootTeacherPage({ title: 'My Students', subtitle: 'Teacher' }, () => {
    const myStudents = students.filter((s) => ASSIGNED_CLASSES.includes(s.className));
    renderSimpleTablePage({
      title: 'My students',
      description: 'Students in your assigned classes.',
      note: 'Assigned classes only: Form 4A, Form 3A',
      stats: [
        { label: 'My students', value: String(myStudents.length), icon: 'graduation-cap', tone: 'brand' },
        { label: 'Active', value: String(myStudents.filter((s) => s.status === 'Active').length), icon: 'check-circle', tone: 'emerald' },
        { label: 'Classes', value: String(ASSIGNED_CLASSES.length), icon: 'book-open', tone: 'sky' },
      ],
      columns: [
        { key: 'name', label: 'Student' },
        { key: 'id', label: 'Admission no.' },
        { key: 'className', label: 'Class' },
        { key: 'guardian', label: 'Guardian' },
        { key: 'status', label: 'Status' },
      ],
      rows: myStudents.map((s) => ({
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
