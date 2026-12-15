import { renderSimplePage } from '../shared/simple-page.js';
import { announcements, communicationStats } from '../../data/mock/communications.js';

renderSimplePage({
  title: 'Communications',
  subtitle: 'Operations',
  description: 'Announcements and notifications for the school community.',
  cards: communicationStats,
  columns: [
    { key: 'title', label: 'Announcement', render: (r) => `<span class="font-semibold text-ink-900">${r.title}</span>` },
    { key: 'audience', label: 'Audience' },
    { key: 'channel', label: 'Channel' },
    { key: 'date', label: 'Date' },
    { key: 'status', label: 'Status', render: () => '<span class="badge-green">Sent</span>' },
  ],
  rows: announcements,
});
