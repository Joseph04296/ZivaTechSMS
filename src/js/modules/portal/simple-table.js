import { renderPageHeader } from '../../components/page-header.js';
import { renderStatCards } from '../../components/stat-card.js';
import { initIcons } from '../../utils/icons.js';

export function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

/** Read-only table page used by the Parent/Guardian and Student portals. */
export function renderSimpleTablePage({
  title,
  subtitle = '',
  description = '',
  stats = [],
  columns = [],
  rows = [],
  note = 'Read-only view',
  actions = '',
}) {
  renderPageHeader('page-header', { title, subtitle, description });
  const statMount = document.getElementById('stat-cards');
  if (stats.length) {
    renderStatCards('stat-cards', stats);
  } else if (statMount) {
    statMount.className = 'hidden';
  }

  const mount = document.getElementById('page-content');
  if (!mount) return;

  mount.innerHTML = `
    <div class="card">
      <div class="px-5 sm:px-6 py-4 border-b border-surface-border flex items-center justify-between gap-4">
        <div>
          <p class="text-sm font-semibold text-ink-900">${escapeHtml(title)}</p>
          <p class="text-xs text-ink-400 mt-0.5">${escapeHtml(note)}</p>
        </div>
        ${actions ? `<div class="flex-shrink-0">${actions}</div>` : ''}
      </div>
      <div class="table-wrap">
        <table class="table">
          <thead>
            <tr>${columns.map((col) => `<th class="${col.align === 'right' ? 'text-right' : ''}">${escapeHtml(col.label)}</th>`).join('')}</tr>
          </thead>
          <tbody>
            ${rows.length ? rows.map((row) => `
              <tr>${columns.map((col) => `<td class="${col.align === 'right' ? 'text-right' : ''}">${row[col.key] ?? ''}</td>`).join('')}</tr>
            `).join('') : `
              <tr><td colspan="${columns.length}" class="px-4 py-10 text-center text-sm text-ink-400">No records to display.</td></tr>
            `}
          </tbody>
        </table>
      </div>
    </div>`;

  initIcons();
}
