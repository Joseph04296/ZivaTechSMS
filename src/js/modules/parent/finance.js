import { bootParentPage } from '../../utils/parent-page.js';
import { renderSimpleTablePage, escapeHtml } from '../portal/simple-table.js';
import { PARENT_USER } from '../../config/identity.js';
import { loadStudents } from '../../utils/student-store.js';
import { invoices } from '../../data/mock/finance.js';
import { formatMWK } from '../../utils/currency.js';

function init() {
  bootParentPage({ title: 'Fees & Invoices', subtitle: 'Parent/Guardian' }, () => {
    const children = loadStudents().filter((s) => s.guardian === PARENT_USER.name);
    const childNames = new Set(children.map((s) => s.name));
    const visible = invoices.filter((i) => childNames.has(i.student));
    const totalBilled = visible.reduce((sum, i) => sum + (i.amount || 0), 0);
    const totalPaid = visible.reduce((sum, i) => sum + (i.paid || 0), 0);
    const totalBalance = children.reduce((sum, s) => sum + (s.feesBalance || 0), 0);

    renderSimpleTablePage({
      title: 'Fees & invoices',
      description: 'Invoices and outstanding balances for your children. Payments are handled by the school Bursar.',
      note: 'Read-only guardian statement (demo view)',
      stats: [
        { label: 'Invoiced', value: formatMWK(totalBilled), icon: 'file-text', tone: 'brand' },
        { label: 'Paid', value: formatMWK(totalPaid), icon: 'check-circle', tone: 'emerald' },
        { label: 'Balance owing', value: formatMWK(totalBalance), icon: 'wallet', tone: 'amber' },
        { label: 'Invoices', value: String(visible.length), icon: 'wallet', tone: 'sky' },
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
