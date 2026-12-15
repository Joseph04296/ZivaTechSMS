import { bootAdminPage } from '../../utils/page.js';
import { renderPageHeader } from '../../components/page-header.js';
import { renderStatCards } from '../../components/stat-card.js';
import { renderDataTable } from '../../components/data-table.js';

/**
 * Shared renderer for simple index pages: header + summary cards + table.
 * Module-specific scripts supply the data and column definitions.
 */
export function renderSimplePage({
  title,
  subtitle,
  description,
  cards = [],
  columns = [],
  rows = [],
  badge = 'Secondary',
  actions = '',
}) {
  bootAdminPage({ title, subtitle }, () => {
    renderPageHeader('page-header', { title, subtitle, description, actions });
    renderStatCards('stat-cards', cards);

    const tableHost = document.getElementById('module-table');
    if (tableHost) {
      tableHost.innerHTML = `
        <div class="card">
          <div class="px-5 sm:px-6 py-4 border-b border-surface-border flex items-center justify-between gap-4">
            <div>
              <h3 class="text-base font-semibold text-ink-950">${title} overview</h3>
              <p class="text-sm text-ink-500 mt-0.5">Current demonstration records</p>
            </div>
            <span class="badge-brand">${badge}</span>
          </div>
          <div id="module-table-data"></div>
        </div>`;
      renderDataTable('module-table-data', { columns, rows });
    }
  });
}
