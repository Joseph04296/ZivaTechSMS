import { bootBursarPage } from '../../utils/bursar-page.js';
import { renderSimpleTablePage, escapeHtml } from './shared.js';
import { invoices } from '../../data/mock/finance.js';
import { formatMWK } from '../../utils/currency.js';

function init() {
  bootBursarPage({ title: 'Balances', subtitle: 'Bursar' }, () => {
    const owing = invoices.filter((i) => (i.balance || 0) > 0);
    const total = owing.reduce((sum, i) => sum + i.balance, 0);
    renderSimpleTablePage({
      title: 'Student balances',
      description: 'Students with outstanding fee balances.',
      note: 'Bursar collection follow-up list',
      stats: [
        { label: 'Students owing', value: String(owing.length), icon: 'users', tone: 'amber' },
        { label: 'Total outstanding', value: formatMWK(total), icon: 'wallet', tone: 'brand' },
      ],
      columns: [
        { key: 'student', label: 'Student' },
        { key: 'className', label: 'Class' },
        { key: 'invoice', label: 'Invoice' },
        { key: 'balance', label: 'Balance', align: 'right' },
      ],
      rows: owing.map((i) => ({
        student: `<span class="font-medium text-ink-900">${escapeHtml(i.student)}</span>`,
        className: escapeHtml(i.className),
        invoice: `<span class="font-mono text-xs">${escapeHtml(i.invoice)}</span>`,
        balance: `<span class="font-semibold text-amber-700">${formatMWK(i.balance)}</span>`,
      })),
    });
  });
}

init();
