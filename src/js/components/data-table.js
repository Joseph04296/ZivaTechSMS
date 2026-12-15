import { initIcons } from '../utils/icons.js';

export function renderDataTable(mountId, { columns, rows, empty = 'No records found' } = {}) {
  const el = document.getElementById(mountId);
  if (!el || !Array.isArray(columns)) return;

  const head = columns.map((c) => `<th>${c.label}</th>`).join('');
  const body = (rows || []).length
    ? rows.map((row) => `<tr>${columns.map((c) => `<td>${c.render ? c.render(row) : (row[c.key] ?? '')}</td>`).join('')}</tr>`).join('')
    : `<tr><td colspan="${columns.length}" class="px-4 py-10 text-center text-ink-400">${empty}</td></tr>`;

  el.innerHTML = `
    <div class="table-wrap">
      <table class="table">
        <thead><tr>${head}</tr></thead>
        <tbody>${body}</tbody>
      </table>
    </div>`;

  initIcons(el);
}
