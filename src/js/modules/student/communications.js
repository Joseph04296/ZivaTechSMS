import { bootStudentPage } from '../../utils/student-page.js';
import { renderSimpleTablePage, escapeHtml } from '../portal/simple-table.js';
import { announcements } from '../../data/mock/communications.js';

function init() {
  bootStudentPage({ title: 'Announcements', subtitle: 'Student' }, () => {
    const visible = announcements.filter((a) => !a.audience.toLowerCase().includes('staff'));

    renderSimpleTablePage({
      title: 'Announcements',
      description: 'School notices for students.',
      note: 'School notices (demo view)',
      stats: [
        { label: 'Notices', value: String(visible.length), icon: 'megaphone', tone: 'brand' },
      ],
      columns: [
        { key: 'title', label: 'Title' },
        { key: 'audience', label: 'Audience' },
        { key: 'channel', label: 'Channel' },
        { key: 'date', label: 'Date' },
      ],
      rows: visible.map((a) => ({
        title: `<span class="font-medium text-ink-900">${escapeHtml(a.title)}</span>`,
        audience: escapeHtml(a.audience),
        channel: `<span class="badge-brand">${escapeHtml(a.channel)}</span>`,
        date: escapeHtml(a.date),
      })),
    });
  });
}

init();
