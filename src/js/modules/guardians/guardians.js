import { renderSimplePage } from '../shared/simple-page.js';
import { guardians, guardianStats } from '../../data/mock/guardians.js';

renderSimplePage({
  title: 'Guardians',
  subtitle: 'School',
  description: 'Parent and guardian records linked to students.',
  cards: guardianStats,
  columns: [
    { key: 'name', label: 'Guardian', render: (r) => `<span class="font-semibold text-ink-900">${r.name}</span>` },
    { key: 'phone', label: 'Phone' },
    { key: 'students', label: 'Linked student(s)', render: (r) => r.students.join(', ') },
    { key: 'relationship', label: 'Relationship' },
    { key: 'address', label: 'Address' },
  ],
  rows: guardians,
});
