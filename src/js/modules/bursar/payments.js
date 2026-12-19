import { bootBursarPage } from '../../utils/bursar-page.js';
import { renderSimpleTablePage, escapeHtml } from './shared.js';
import { invoices } from '../../data/mock/finance.js';
import { formatMWK } from '../../utils/currency.js';

function init() {
  bootBursarPage({ title: 'Payments', subtitle: 'Bursar' }, () => {
    const paidTotal = invoices.reduce((sum, i) => sum + (i.paid || 0), 0);
    renderSimpleTablePage({
      title: 'Payments',
      description: 'Capture and review fee payments.',
      note: 'Demo view — payment capture workflow can be added next',
      stats: [
        { label: 'Recorded payments', value: formatMWK(paidTotal), icon: 'wallet', tone: 'emerald' },
        { label: 'Invoices touched', value: String(invoices.length), icon: 'file-text', tone: 'brand' },
      ],
      columns: [
        { key: 'invoice', label: 'Invoice' },
        { key: 'student', label: 'Student' },
        { key: 'paid', label: 'Paid', align: 'right' },
        { key: 'balance', label: 'Balance', align: 'right' },
        { key: 'status', label: 'Status' },
      ],
      rows: invoices.map((i) => ({
        invoice: `<span class="font-mono text-xs">${escapeHtml(i.invoice)}</span>`,
        student: `<span class="font-medium text-ink-900">${escapeHtml(i.student)}</span>`,
        paid: formatMWK(i.paid),
        balance: formatMWK(i.balance),
        status: i.balance > 0 ? '<span class="badge-amber">Outstanding</span>' : '<span class="badge-green">Cleared</span>',
      })),
    });
  });
}

init();
