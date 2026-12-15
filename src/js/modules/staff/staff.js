import { renderSimplePage } from '../shared/simple-page.js';
import { staff, staffStats } from '../../data/mock/staff.js';

renderSimplePage({
  title: 'Staff',
  subtitle: 'School',
  description: 'Teacher and employee records for the secondary school.',
  cards: staffStats,
  columns: [
    { key: 'name', label: 'Name', render: (r) => `<span class="font-semibold text-ink-900">${r.name}</span>` },
    { key: 'role', label: 'Role' },
    { key: 'department', label: 'Department' },
    { key: 'phone', label: 'Phone' },
    {
      key: 'status',
      label: 'Status',
      render: (r) => r.status === 'Active' ? '<span class="badge-green">Active</span>' : '<span class="badge-amber">On leave</span>',
    },
  ],
  rows: staff,
});
