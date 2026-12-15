import { bootAdminPage } from '../../utils/page.js';
import { renderDataTable } from '../../components/data-table.js';
import { academicYears } from '../../data/mock/school.js';
import { showModal } from '../../components/modal.js';
import { showToast } from '../../components/notifications.js';

bootAdminPage({ title: 'Academic Years', subtitle: 'School Setup' }, () => {
  renderDataTable('academic-years-table', {
    columns: [
      { key: 'year', label: 'Academic year', render: (r) => `<span class="font-semibold text-ink-900">${r.year}</span>` },
      { key: 'terms', label: 'Terms', render: (r) => r.terms.join(' · ') },
      {
        key: 'current',
        label: 'Status',
        render: (r) => r.current ? '<span class="badge-green">Current</span>' : '<span class="badge-gray">Archived</span>',
      },
      { key: 'actions', label: '', render: () => '<button class="btn-ghost px-2 py-1">Manage</button>' },
    ],
    rows: academicYears,
  });

  document.getElementById('add-year').addEventListener('click', () => {
    showModal({
      title: 'Add academic year',
      body: '<p>Demo form. Academic year creation will be wired to the backend later.</p>',
      confirmText: 'Create year',
      onConfirm: () => showToast('Academic year created (demo)', 'success'),
    });
  });
});
