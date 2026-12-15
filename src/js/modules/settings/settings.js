import { renderSimplePage } from '../shared/simple-page.js';
import { users, settingAreas } from '../../data/mock/settings.js';
import { ROLE_LAYERS, MODULE_ACCESS, canAccessModule } from '../../config/roles.js';

const statusBadge = (status) => status === 'Active'
  ? '<span class="badge-green">Active</span>'
  : '<span class="badge-gray">Inactive</span>';

const roles = [...ROLE_LAYERS.platform, ...ROLE_LAYERS.school];
const moduleKeys = Object.keys(MODULE_ACCESS);
const moduleLabel = (key) => key.replace(/-/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase());

renderSimplePage({
  title: 'Settings & Users',
  subtitle: 'Operations',
  description: 'School configuration, user accounts and role permissions.',
  cards: [
    { label: 'Users', value: users.length },
    { label: 'Role layers', value: Object.keys(ROLE_LAYERS).length },
    { label: 'Managed modules', value: Object.keys(MODULE_ACCESS).length },
    { label: 'Demo school', value: 'Likuni Boys' },
  ],
  columns: [
    { key: 'name', label: 'Name', render: (r) => `<span class="font-semibold text-ink-900">${r.name}</span>` },
    { key: 'email', label: 'Email' },
    { key: 'role', label: 'Role' },
    { key: 'lastActive', label: 'Last active' },
    { key: 'status', label: 'Status', render: (r) => statusBadge(r.status) },
  ],
  rows: users,
});

const tableHost = document.getElementById('module-table');
if (tableHost) {
  tableHost.insertAdjacentHTML('beforeend', `
    <div class="card mt-4">
      <div class="px-5 sm:px-6 py-4 border-b border-surface-border">
        <h3 class="text-base font-semibold text-ink-950">Configuration areas</h3>
        <p class="text-sm text-ink-500 mt-0.5">Settings that must be completed during school onboarding.</p>
      </div>
      <div class="table-wrap">
        <table class="table">
          <thead><tr><th>Area</th><th>Description</th><th>Last updated</th></tr></thead>
          <tbody>
            ${settingAreas.map((area) => `
              <tr>
                <td class="font-medium text-ink-900">${area.name}</td>
                <td>${area.description}</td>
                <td class="text-ink-500">${area.updated}</td>
              </tr>`).join('')}
          </tbody>
        </table>
      </div>
    </div>

    <div class="card mt-4">
      <div class="px-5 sm:px-6 py-4 border-b border-surface-border">
        <h3 class="text-base font-semibold text-ink-950">Role access summary</h3>
        <p class="text-sm text-ink-500 mt-0.5">UI guidance only. The API must enforce these permissions.</p>
      </div>
      <div class="table-wrap">
        <table class="table text-xs">
          <thead>
            <tr>
              <th>Role</th>
              ${moduleKeys.map((key) => `<th class="text-center whitespace-nowrap">${moduleLabel(key)}</th>`).join('')}
            </tr>
          </thead>
          <tbody>
            ${roles.map((role) => `
              <tr>
                <td class="font-medium text-ink-900 whitespace-nowrap">${role}</td>
                ${moduleKeys.map((key) => `
                  <td class="text-center ${canAccessModule(role, key) ? 'text-emerald-600' : 'text-ink-300'}">
                    ${canAccessModule(role, key) ? '✓' : '—'}
                  </td>`).join('')}
              </tr>`).join('')}
          </tbody>
        </table>
      </div>
    </div>`);
}
