import { bootBursarPage } from '../../utils/bursar-page.js';
import { renderSimpleTablePage, escapeHtml } from './shared.js';
import { invoices } from '../../data/mock/finance.js';
import { formatMWK } from '../../utils/currency.js';

function init() {
  bootBursarPage({ title: 'Invoices', subtitle: 'Bursar' }, () => {
    const outstanding = invoices.reduce((sum, i) => sum + (i.balance || 0), 0);
    renderSimpleTablePage({
      title: 'Invoices',
      description: 'Create and monitor student fee invoices.',
      note: 'Bursar-managed records (demo view)',
      stats: [
        { label: 'Invoices', value: String(invoices.length), icon: 'file-text', tone: 'brand' },
        { label: 'Outstanding', value: formatMWK(outstanding), icon: 'wallet', tone: 'amber' },
        { label: 'Fully paid', value: String(invoices.filter((i) => i.status === 'Paid').length), icon: 'check-circle', tone: 'emerald' },
      ],
      columns: [
        { key: 'invoice', label: 'Invoice' },
        { key: 'student', label: 'Student' },
        { key: 'className', label: 'Class' },
        { key: 'amount', label: 'Amount', align: 'right' },
        { key: 'paid', label: 'Paid', align: 'right' },
        { key: 'balance', label: 'Balance', align: 'right' },
        { key: 'status', label: 'Status' },
      ],
      rows: invoices.map((i) => ({
        invoice: `<span class="font-mono text-xs">${escapeHtml(i.invoice)}</span>`,
        student: `<span class="font-medium text-ink-900">${escapeHtml(i.student)}</span>`,
        className: escapeHtml(i.className),
        amount: formatMWK(i.amount),
        paid: formatMWK(i.paid),
        balance: i.balance > 0 ? formatMWK(i.balance) : '<span class="text-emerald-700 font-medium">Cleared</span>',
        status: i.status === 'Paid' ? '<span class="badge-green">Paid</span>' : '<span class="badge-amber">Partly paid</span>',
      })),
    });
  });
}

init();
