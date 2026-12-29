import { bootAdminPage } from '../../utils/page.js';
import { renderPageHeader } from '../../components/page-header.js';
import { renderStatCards } from '../../components/stat-card.js';
import { showModal } from '../../components/modal.js';
import { showToast } from '../../components/notifications.js';
import { initIcons } from '../../utils/icons.js';
import { users as mockUsers, settingAreas } from '../../data/mock/settings.js';
import { ROLE_LAYERS, MODULE_ACCESS, canAccessModule } from '../../config/roles.js';
import { loadUsers, saveUsers, resetUsers, homeForRole } from '../../utils/user-store.js';
import { getQueryParam } from '../../utils/query.js';

const searchQuery = getQueryParam('q').toLowerCase();
const roles = [...ROLE_LAYERS.platform, ...ROLE_LAYERS.school];
const moduleKeys = Object.keys(MODULE_ACCESS);
let users = loadUsers();

function esc(v) {
  return String(v ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#039;');
}
function moduleLabel(key) {
  return key.replace(/-/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase());
}
function badge(status) {
  return status === 'Active' ? '<span class="badge-green">Active</span>' : '<span class="badge-gray">Inactive</span>';
}

function render() {
  const mount = document.getElementById('module-table');
  if (!mount) return;

  const visibleUsers = searchQuery
    ? users.filter((u) => [u.name, u.email, u.role].some((v) => String(v || '').toLowerCase().includes(searchQuery)))
    : users;

  renderStatCards('stat-cards', [
    { label: 'Users', value: String(users.length), icon: 'users', tone: 'brand' },
    { label: 'Active', value: String(users.filter((u) => u.status === 'Active').length), icon: 'user-check', tone: 'emerald' },
    { label: 'Teachers', value: String(users.filter((u) => u.role === 'Teacher').length), icon: 'book-open', tone: 'sky' },
    { label: 'Roles', value: String(roles.length), icon: 'settings', tone: 'amber' },
  ]);

  mount.innerHTML = `
    <div class="card">
      <div class="px-5 sm:px-6 py-4 border-b border-surface-border flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
        <div>
          <h3 class="text-base font-semibold text-ink-950">User accounts</h3>
          <p class="text-sm text-ink-500 mt-0.5">School Administrator creates accounts and assigns roles. Demo accounts are saved in this browser.</p>
        </div>
        <div class="flex items-center gap-2">
          ${searchQuery ? '<a href="/school/settings.html" class="text-xs font-medium text-brand-700 hover:text-brand-800">Clear filter</a>' : ''}
          <button id="reset-users" class="btn-secondary">Reset demo</button>
          <button id="add-user" class="btn-primary"><i data-lucide="plus" class="w-4 h-4"></i><span>Add user</span></button>
        </div>
      </div>
      <div class="table-wrap">
        <table class="table">
          <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Status</th><th class="text-right">Action</th></tr></thead>
          <tbody>
            ${visibleUsers.map((u) => `
              <tr>
                <td><div class="font-medium text-ink-900">${esc(u.name)}</div><div class="text-xs text-ink-400">${esc(u.initials)}</div></td>
                <td class="text-ink-600">${esc(u.email)}</td>
                <td>${esc(u.role)}</td>
                <td>${badge(u.status)}</td>
                <td class="text-right">
                  <button class="btn-ghost px-2 py-2" data-edit-user="${esc(u.email)}" aria-label="Edit ${esc(u.name)}"><i data-lucide="chevron-right" class="w-4 h-4"></i></button>
                </td>
              </tr>`).join('')}
          </tbody>
        </table>
      </div>
    </div>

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
                <td class="font-medium text-ink-900">${esc(area.name)}</td>
                <td>${esc(area.description)}</td>
                <td class="text-ink-500">${esc(area.updated)}</td>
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
                  <td class="text-center ${canAccessModule(role, key) ? 'text-emerald-600 font-semibold' : 'text-ink-300'}">
                    ${canAccessModule(role, key) ? 'Yes' : 'No'}
                  </td>`).join('')}
              </tr>`).join('')}
          </tbody>
        </table>
      </div>
    </div>`;

  document.getElementById('add-user')?.addEventListener('click', () => openUserForm());
  document.getElementById('reset-users')?.addEventListener('click', () => {
    users = resetUsers();
    render();
    showToast('Demo users reset.', 'info');
  });
  mount.querySelectorAll('[data-edit-user]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const user = users.find((u) => u.email === btn.dataset.editUser);
      if (user) openUserForm(user);
    });
  });
  initIcons(mount);
}

function openUserForm(existing) {
  const isEdit = !!existing;
  const body = `
    <form class="space-y-4">
      <div><label class="label" for="u-name">Full name</label><input id="u-name" class="input" value="${esc(existing?.name || '')}" placeholder="e.g. Grace Moyo" /></div>
      <div><label class="label" for="u-email">Email</label><input id="u-email" class="input" type="email" value="${esc(existing?.email || '')}" placeholder="name@likuniboys.edu.mw" /></div>
      <div class="grid grid-cols-2 gap-3">
        <div><label class="label" for="u-role">Role</label>
          <select id="u-role" class="input">${roles.map((r) => `<option value="${esc(r)}"${r === (existing?.role || 'Teacher') ? ' selected' : ''}>${esc(r)}</option>`).join('')}</select>
        </div>
        <div><label class="label" for="u-status">Status</label>
          <select id="u-status" class="input"><option value="Active"${existing?.status !== 'Inactive' ? ' selected' : ''}>Active</option><option value="Inactive"${existing?.status === 'Inactive' ? ' selected' : ''}>Inactive</option></select>
        </div>
      </div>
      <div><label class="label" for="u-password">Password (demo)</label><input id="u-password" class="input" value="${esc(existing?.password || 'password123')}" /></div>
      <p class="text-xs text-ink-400">Admin-created account. The role determines the portal home and allowed access.</p>
    </form>`;

  const modal = showModal({
    title: isEdit ? 'Edit user account' : 'Create user account',
    body,
    footer: `
      <button class="btn-secondary" data-modal-close>Cancel</button>
      ${isEdit ? '<button class="btn-ghost text-rose-600" id="delete-user">Remove</button>' : ''}
      <button class="btn-primary" id="save-user">${isEdit ? 'Save changes' : 'Create account'}</button>`,
  });

  modal.element.querySelector('#save-user')?.addEventListener('click', () => {
    const name = modal.element.querySelector('#u-name').value.trim();
    const email = modal.element.querySelector('#u-email').value.trim().toLowerCase();
    const role = modal.element.querySelector('#u-role').value;
    const status = modal.element.querySelector('#u-status').value;
    const password = modal.element.querySelector('#u-password').value.trim() || 'password123';
    if (!name || !email) { showToast('Name and email are required.', 'error'); return; }
    const record = {
      name,
      shortName: name.split(' ')[0],
      initials: name.split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase(),
      email,
      role,
      status,
      password,
      home: homeForRole(role),
      lastActive: existing?.lastActive || '—',
    };
    if (isEdit) {
      users = users.map((u) => (u.email === existing.email ? record : u));
    } else {
      if (users.some((u) => u.email === email)) { showToast('An account with this email already exists.', 'error'); return; }
      users.unshift(record);
    }
    saveUsers(users);
    render();
    modal.close();
    showToast(isEdit ? 'Account updated.' : 'Account created.', 'success');
  });

  modal.element.querySelector('#delete-user')?.addEventListener('click', () => {
    users = users.filter((u) => u.email !== existing.email);
    saveUsers(users);
    render();
    modal.close();
    showToast('Account removed.', 'info');
  });
}

function init() {
  bootAdminPage({ title: 'Settings & Users', subtitle: 'Operations' }, () => {
    renderPageHeader('page-header', {
      title: 'Settings & Users',
      subtitle: 'Operations',
      description: 'School configuration, user accounts and role permissions.',
    });
    render();
  });
}

init();
