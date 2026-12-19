import { bootBursarPage } from '../../utils/bursar-page.js';
import { renderPageHeader } from '../../components/page-header.js';
import { renderStatCards } from '../../components/stat-card.js';
import { formatMWK } from '../../utils/currency.js';
import { invoices } from '../../data/mock/finance.js';
import { initIcons } from '../../utils/icons.js';

function esc(value) {
  return String(value ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#039;');
}

function init() {
  bootBursarPage({ title: 'Dashboard', subtitle: 'Bursar' }, () => {
    const collected = invoices.reduce((sum, i) => sum + (i.paid || 0), 0);
    const outstanding = invoices.reduce((sum, i) => sum + (i.balance || 0), 0);
    renderPageHeader('page-header', {
      title: 'Finance overview',
      subtitle: 'Welcome back, Patrick',
      description: 'Track collections, outstanding balances and payment activity.',
      dark: true,
      showSchool: false,
      actions: `
        <span class="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-white/10 border border-white/20 text-sm text-white">
          <span class="w-2 h-2 rounded-full bg-emerald-400"></span>
          <span>Term 2 · 2025/2026</span>
        </span>`,
    });

    renderStatCards('stat-cards', [
      { label: 'Collected', value: formatMWK(collected), icon: 'wallet', tone: 'emerald', note: 'sample invoices' },
      { label: 'Outstanding', value: formatMWK(outstanding), icon: 'file-text', tone: 'amber', note: 'sample invoices' },
      { label: 'Invoices', value: String(invoices.length), icon: 'file-text', tone: 'brand' },
      { label: 'Owing students', value: String(invoices.filter((i) => (i.balance || 0) > 0).length), icon: 'users', tone: 'sky' },
    ]);

    const mount = document.getElementById('page-content');
    mount.innerHTML = `
      <div class="card">
        <div class="px-5 sm:px-6 py-4 border-b border-surface-border">
          <p class="text-sm font-semibold text-ink-900">Latest invoices</p>
          <p class="text-xs text-ink-400 mt-0.5">Payment and balance status</p>
        </div>
        <div class="table-wrap">
          <table class="table">
            <thead>
              <tr><th>Invoice</th><th>Student</th><th>Class</th><th class="text-right">Amount</th><th class="text-right">Balance</th><th>Status</th></tr>
            </thead>
            <tbody>
              ${invoices.map((i) => `
                <tr>
                  <td class="font-mono text-xs">${esc(i.invoice)}</td>
                  <td class="font-medium text-ink-900">${esc(i.student)}</td>
                  <td>${esc(i.className)}</td>
                  <td class="text-right">${formatMWK(i.amount)}</td>
                  <td class="text-right">${formatMWK(i.balance)}</td>
                  <td>${i.status === 'Paid' ? '<span class="badge-green">Paid</span>' : '<span class="badge-amber">Partly paid</span>'}</td>
                </tr>`).join('')}
            </tbody>
          </table>
        </div>
      </div>`;
    initIcons();
  });
}

init();
