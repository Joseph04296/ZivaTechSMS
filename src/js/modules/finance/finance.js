import { renderSimplePage } from '../shared/simple-page.js';
import { invoices, financeStats } from '../../data/mock/finance.js';
import { formatMWK } from '../../utils/currency.js';

renderSimplePage({
  title: 'Fees & Finance',
  subtitle: 'Operations',
  description: 'Fee structures, invoices, payments and balances.',
  cards: financeStats,
  columns: [
    { key: 'invoice', label: 'Invoice', render: (r) => `<span class="font-mono text-xs font-semibold text-brand-700">${r.invoice}</span>` },
    { key: 'student', label: 'Student', render: (r) => `<span class="font-semibold text-ink-900">${r.student}</span>` },
    { key: 'className', label: 'Class' },
    { key: 'amount', label: 'Amount', render: (r) => formatMWK(r.amount) },
    { key: 'paid', label: 'Paid', render: (r) => formatMWK(r.paid) },
    { key: 'balance', label: 'Balance', render: (r) => r.balance === 0 ? '<span class="text-emerald-700 font-medium">Cleared</span>' : formatMWK(r.balance) },
    { key: 'status', label: 'Status', render: (r) => r.status === 'Paid' ? '<span class="badge-green">Paid</span>' : '<span class="badge-amber">Partly paid</span>' },
  ],
  rows: invoices,
});
