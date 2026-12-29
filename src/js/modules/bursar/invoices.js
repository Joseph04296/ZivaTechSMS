import { bootBursarPage } from '../../utils/bursar-page.js';
import { renderSimpleTablePage, escapeHtml } from './shared.js';
import { invoices } from '../../data/mock/finance.js';
import { formatMWK } from '../../utils/currency.js';
import { getQueryParam } from '../../utils/query.js';

function init() {
  bootBursarPage({ title: 'Invoices', subtitle: 'Bursar' }, () => {
    const query = getQueryParam('q');
    const term = query.toLowerCase();
    const visible = term
      ? invoices.filter((i) => [i.invoice, i.student, i.className].some((v) => String(v || '').toLowerCase().includes(term)))
      : invoices;
    const outstanding = visible.reduce((sum, i) => sum + (i.balance || 0), 0);

    renderSimpleTablePage({
      title: 'Invoices',
      description: 'Create and monitor student fee invoices.',
      note: query ? `Filtered by "${query}" · Bursar-managed records (demo view)` : 'Bursar-managed records (demo view)',
      actions: query ? '<a href="/bursar/invoices.html" class="text-xs font-medium text-brand-700 hover:text-brand-800">Clear filter</a>' : '',
      stats: [
        { label: 'Invoices', value: String(visible.length), icon: 'file-text', tone: 'brand' },
        { label: 'Outstanding', value: formatMWK(outstanding), icon: 'wallet', tone: 'amber' },
        { label: 'Fully paid', value: String(visible.filter((i) => i.status === 'Paid').length), icon: 'check-circle', tone: 'emerald' },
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
      rows: visible.map((i) => ({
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
