import { bootAdminPage } from '../../utils/page.js';
import { renderPageHeader } from '../../components/page-header.js';
import { renderStatCards } from '../../components/stat-card.js';
import { renderDataTable } from '../../components/data-table.js';
import { academicYears, classes, subjects, streams } from '../../data/mock/school.js';

bootAdminPage({ title: 'Classes & Subjects', subtitle: 'School Setup' }, () => {
  renderPageHeader('page-header', {
    title: 'Classes & Subjects',
    subtitle: 'School Setup',
    description: 'Manage Forms 1–4 classes, streams and subject allocation.',
  });

  renderStatCards('stat-cards', [
    { label: 'Classes', value: classes.length },
    { label: 'Subjects', value: subjects.length },
    { label: 'Streams', value: streams.length },
    { label: 'Academic year', value: academicYears[0].year },
  ]);

  document.getElementById('classes-table').innerHTML = `
    <div class="card">
      <div class="px-5 sm:px-6 py-4 border-b border-surface-border">
        <h3 class="text-base font-semibold text-ink-950">Classes</h3>
        <p class="text-sm text-ink-500 mt-0.5">Form 1–4 classes with class teachers and enrolment.</p>
      </div>
      <div id="classes-table-data"></div>
    </div>`;

  renderDataTable('classes-table-data', {
    columns: [
      { key: 'name', label: 'Class', render: (r) => `<span class="font-semibold text-ink-900">${r.name}</span>` },
      { key: 'level', label: 'Form' },
      { key: 'stream', label: 'Stream' },
      { key: 'classTeacher', label: 'Class teacher' },
      {
        key: 'enrolled',
        label: 'Enrolment',
        render: (r) => `${r.enrolled} / ${r.capacity}`,
      },
    ],
    rows: classes,
  });

  document.getElementById('subjects-table').innerHTML = `
    <div class="card">
      <div class="px-5 sm:px-6 py-4 border-b border-surface-border">
        <h3 class="text-base font-semibold text-ink-950">Subjects</h3>
        <p class="text-sm text-ink-500 mt-0.5">Subjects offered in the secondary school curriculum.</p>
      </div>
      <div id="subjects-table-data"></div>
    </div>`;

  renderDataTable('subjects-table-data', {
    columns: [
      { key: 'name', label: 'Subject', render: (r) => `<span class="font-semibold text-ink-900">${r.name}</span>` },
      { key: 'code', label: 'Code' },
      { key: 'department', label: 'Department' },
      { key: 'levels', label: 'Offered in', render: (r) => r.levels.join(', ') },
    ],
    rows: subjects,
  });
});
