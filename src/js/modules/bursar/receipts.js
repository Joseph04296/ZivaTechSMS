import { bootBursarPage } from '../../utils/bursar-page.js';
import { renderSimpleTablePage, escapeHtml } from './shared.js';
import { invoices } from '../../data/mock/finance.js';
import { formatMWK } from '../../utils/currency.js';

function init() {
  bootBursarPage({ title: 'Receipts', subtitle: 'Bursar' }, () => {
    renderSimpleTablePage({
      title: 'Receipts',
      description: 'Issue and preview payment receipts.',
      note: 'Demo view — print/preview workflow can be added next',
      stats: [
        { label: 'Receipts', value: String(invoices.length), icon: 'file-text', tone: 'brand' },
        { label: 'With payments', value: String(invoices.filter((i) => (i.paid || 0) > 0).length), icon: 'wallet', tone: 'emerald' },
      ],
      columns: [
        { key: 'receipt', label: 'Receipt' },
        { key: 'invoice', label: 'Invoice' },
        { key: 'student', label: 'Student' },
        { key: 'paid', label: 'Paid', align: 'right' },
        { key: 'status', label: 'Status' },
      ],
      rows: invoices.map((i, index) => ({
        receipt: `<span class="font-mono text-xs">RCP-2026-${String(index + 1).padStart(4, '0')}</span>`,
        invoice: `<span class="font-mono text-xs">${escapeHtml(i.invoice)}</span>`,
        student: `<span class="font-medium text-ink-900">${escapeHtml(i.student)}</span>`,
        paid: formatMWK(i.paid),
        status: i.balance > 0 ? '<span class="badge-amber">Partial</span>' : '<span class="badge-green">Full</span>',
      })),
    });
  });
}

init();
