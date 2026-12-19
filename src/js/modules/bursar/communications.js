import { bootBursarPage } from '../../utils/bursar-page.js';
import { renderSimpleTablePage, escapeHtml } from './shared.js';
import { announcements } from '../../data/mock/communications.js';

function init() {
  bootBursarPage({ title: 'Notices', subtitle: 'Bursar' }, () => {
    const financeNotices = announcements.filter((a) => /fee|payment|invoice|finance/i.test(`${a.title} ${a.message}`));
    renderSimpleTablePage({
      title: 'Finance notices',
      description: 'Payment reminders and finance-related school notices.',
      note: 'Bursar may post finance notices (demo view)',
      stats: [
        { label: 'Notices', value: String(financeNotices.length || announcements.length), icon: 'megaphone', tone: 'brand' },
      ],
      columns: [
        { key: 'title', label: 'Title' },
        { key: 'audience', label: 'Audience' },
        { key: 'date', label: 'Date' },
        { key: 'status', label: 'Status' },
      ],
      rows: (financeNotices.length ? financeNotices : announcements).map((a) => ({
        title: `<div class="font-medium text-ink-900">${escapeHtml(a.title)}</div><div class="text-xs text-ink-400">${escapeHtml(a.message || '')}</div>`,
        audience: escapeHtml(a.audience || ''),
        date: escapeHtml(a.date || ''),
        status: `<span class="badge-brand">${escapeHtml(a.status || 'Posted')}</span>`,
      })),
    });
  });
}

init();
