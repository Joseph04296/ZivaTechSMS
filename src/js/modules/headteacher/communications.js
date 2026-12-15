import { bootHeadteacherPage } from '../../utils/headteacher-page.js';
import { renderSimpleTablePage, escapeHtml } from './shared.js';
import { announcements } from '../../data/mock/communications.js';

function init() {
  bootHeadteacherPage({ title: 'Communications', subtitle: 'Headteacher' }, () => {
    renderSimpleTablePage({
      title: 'Communications',
      description: 'Review and manage school announcements.',
      note: 'Headteacher can post/manage school notices (demo view)',
      stats: [
        { label: 'Announcements', value: String(announcements.length), icon: 'megaphone', tone: 'brand' },
        { label: 'Audiences', value: String(new Set(announcements.map((a) => a.audience)).size), icon: 'users', tone: 'emerald' },
      ],
      columns: [
        { key: 'title', label: 'Title' },
        { key: 'audience', label: 'Audience' },
        { key: 'date', label: 'Date' },
        { key: 'status', label: 'Status' },
      ],
      rows: announcements.map((a) => ({
        title: `<div class="font-medium text-ink-900">${escapeHtml(a.title)}</div><div class="text-xs text-ink-400">${escapeHtml(a.message || '')}</div>`,
        audience: escapeHtml(a.audience || ''),
        date: escapeHtml(a.date || ''),
        status: `<span class="badge-brand">${escapeHtml(a.status || 'Posted')}</span>`,
      })),
    });
  });
}

init();
