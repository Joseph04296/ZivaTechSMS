import { initIcons } from '../utils/icons.js';
import { logout } from '../utils/session.js';
import { DEMO_SCHOOL } from '../config/identity.js';
import { canAccessModule } from '../config/roles.js';
import { loadStudents } from '../utils/student-store.js';
import { loadUsers } from '../utils/user-store.js';
import { invoices } from '../data/mock/finance.js';

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

export function buildSearchResults(query, role) {
  if (!['School Administrator', 'Headteacher', 'Teacher', 'Bursar'].includes(role)) return [];
  const term = String(query || '').trim().toLowerCase();
  if (term.length < 2) return [];

  const matches = (...fields) => fields.some((field) => String(field || '').toLowerCase().includes(term));
  const results = [];

  const studentPage = {
    'School Administrator': '/school/students.html',
    Headteacher: '/headteacher/students.html',
    Teacher: '/teacher/students.html',
  }[role];

  if (studentPage) {
    loadStudents()
      .filter((student) => matches(student.name, student.id, student.className, student.guardian))
      .slice(0, 5)
      .forEach((student) => {
        results.push({
          type: 'Student',
          label: student.name,
          meta: `${student.id} · ${student.className}`,
          href: `${studentPage}?q=${encodeURIComponent(student.id)}`,
        });
      });
  }

  if (canAccessModule(role, 'settings')) {
    loadUsers()
      .filter((user) => matches(user.name, user.email, user.role))
      .slice(0, 3)
      .forEach((user) => {
        results.push({
          type: 'Staff',
          label: user.name,
          meta: `${user.role} · ${user.email}`,
          href: `/school/settings.html?q=${encodeURIComponent(user.email)}`,
        });
      });
  }

  if (canAccessModule(role, 'finance')) {
    invoices
      .filter((invoice) => matches(invoice.invoice, invoice.student, invoice.className))
      .slice(0, 4)
      .forEach((invoice) => {
        results.push({
          type: 'Invoice',
          label: invoice.student,
          meta: `${invoice.invoice} · ${invoice.className}`,
          href: `/bursar/invoices.html?q=${encodeURIComponent(invoice.invoice)}`,
        });
      });
  }

  return results;
}

export function renderTopbar(
  mountId = 'topbar',
  { pageTitle = '', user = DEMO_SCHOOL.currentUser } = {}
) {
  const mount = document.getElementById(mountId);
  if (!mount) return;

  const showSearch = ['School Administrator', 'Headteacher', 'Teacher', 'Bursar'].includes(user.role);

  mount.innerHTML = `
    <header class="h-16 bg-white/85 backdrop-blur-sm border-b border-surface-border sticky top-0 z-20">
      <div class="h-full px-4 sm:px-6 flex items-center justify-between gap-3">
        <div class="flex items-center gap-2 min-w-0 flex-1">
          <button id="sidebar-open" class="lg:hidden p-2 -ml-2 rounded-lg text-ink-700 hover:bg-surface-muted" aria-label="Open menu">
            <i data-lucide="menu" class="w-5 h-5"></i>
          </button>

          ${showSearch ? `
          <div class="relative w-full max-w-[190px] sm:w-72 sm:max-w-none lg:w-96" id="topbar-search-wrap">
            <label class="flex items-center gap-2 bg-white border border-surface-border rounded-lg px-3 py-2 w-full shadow-sm">
              <i data-lucide="search" class="w-4 h-4 text-ink-300 flex-shrink-0"></i>
              <input
                id="topbar-search"
                type="search"
                placeholder="Search students, staff, invoices..."
                aria-label="Search ${escapeHtml(pageTitle || 'records')}"
                autocomplete="off"
                class="bg-transparent text-sm text-ink-900 placeholder:text-ink-300 outline-none w-full"
              />
              <kbd class="hidden lg:inline-flex items-center text-[10px] font-semibold text-ink-300 border border-surface-border rounded px-1.5 py-0.5">Ctrl K</kbd>
            </label>
            <div id="topbar-search-results" class="hidden absolute left-0 top-full mt-2 w-60 sm:w-80 card p-2 shadow-soft z-30"></div>
          </div>` : ''}
        </div>

        <div class="flex items-center gap-1 sm:gap-2 flex-shrink-0">
          <span aria-hidden="true" class="hidden sm:inline-flex p-2.5 text-ink-300">
            <i data-lucide="help-circle" class="w-5 h-5"></i>
          </span>
          <span aria-hidden="true" class="hidden sm:inline-flex p-2.5 text-ink-300">
            <i data-lucide="message-square" class="w-5 h-5"></i>
          </span>
          <span aria-hidden="true" class="relative inline-flex p-2.5 text-ink-300">
            <i data-lucide="bell" class="w-5 h-5"></i>
            <span class="absolute top-2 right-2 w-2 h-2 bg-brand-600 rounded-full ring-2 ring-white"></span>
          </span>

          <div class="hidden sm:block w-px h-7 bg-surface-border mx-1"></div>

          <div class="relative">
            <button id="user-menu-button" class="flex items-center gap-2.5 pl-1 pr-1 sm:pr-2 py-1 rounded-lg hover:bg-surface-muted" aria-haspopup="true" aria-expanded="false" aria-controls="user-menu">
              <div class="relative">
                <div class="w-9 h-9 rounded-full bg-brand-600 text-white flex items-center justify-center text-xs font-semibold ring-2 ring-accent">${user.initials}</div>
                <span class="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-emerald-500 rounded-full ring-2 ring-white"></span>
              </div>
              <div class="hidden sm:block text-left leading-tight">
                <p class="text-sm font-medium text-ink-900">Welcome back, ${user.shortName}</p>
                <p class="text-[11px] text-ink-500">${user.role}</p>
              </div>
              <i data-lucide="chevron-down" class="w-4 h-4 text-ink-300 hidden sm:block"></i>
            </button>

            <div id="user-menu" class="hidden absolute right-0 top-full mt-2 w-64 card p-2 shadow-soft z-30">
              <div class="px-3 py-2 border-b border-surface-border mb-1">
                <p class="text-sm font-semibold text-ink-900">${user.name}</p>
                <p class="text-xs text-ink-500">${user.role} · ${DEMO_SCHOOL.name}</p>
              </div>
              <button id="logout-button" class="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-rose-700 hover:bg-accent text-left">
                <i data-lucide="log-out" class="w-4 h-4"></i>
                <span>Log out</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </header>`;

  document.getElementById('sidebar-open')?.addEventListener('click', () => {
    if (window.__zivaOpenSidebar) window.__zivaOpenSidebar();
  });

  const searchInput = document.getElementById('topbar-search');
  const searchResults = document.getElementById('topbar-search-results');
  const searchWrap = document.getElementById('topbar-search-wrap');

  function closeSearchResults() {
    searchResults?.classList.add('hidden');
  }

  function renderSearchResults() {
    if (!searchResults || !searchInput) return;
    const query = searchInput.value.trim();
    if (query.length < 2) {
      searchResults.innerHTML = '';
      closeSearchResults();
      return;
    }

    const items = buildSearchResults(query, user.role);
    searchResults.innerHTML = items.length
      ? items.map((item) => `
          <a href="${item.href}" class="flex items-center justify-between gap-3 px-3 py-2 rounded-lg hover:bg-surface-muted">
            <div class="min-w-0">
              <p class="text-sm font-medium text-ink-900 truncate">${escapeHtml(item.label)}</p>
              <p class="text-[11px] text-ink-400 truncate">${escapeHtml(item.meta)}</p>
            </div>
            <span class="text-[10px] font-medium uppercase tracking-wider text-brand-700 flex-shrink-0">${item.type}</span>
          </a>`).join('')
      : `<p class="px-3 py-3 text-xs text-ink-400">No matching records found.</p>`;
    searchResults.classList.remove('hidden');
  }

  searchInput?.addEventListener('input', renderSearchResults);
  searchInput?.addEventListener('focus', renderSearchResults);
  searchResults?.addEventListener('click', closeSearchResults);

  document.addEventListener('keydown', (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      searchInput?.focus();
    } else if (event.key === 'Escape') {
      closeSearchResults();
      searchInput?.blur();
      closeUserMenu();
    }
  });

  document.addEventListener('click', (event) => {
    if (!searchWrap?.contains(event.target)) closeSearchResults();
    if (!userMenu?.contains(event.target) && !userMenuButton?.contains(event.target)) closeUserMenu();
  });

  const userMenuButton = document.getElementById('user-menu-button');
  const userMenu = document.getElementById('user-menu');
  function closeUserMenu() {
    userMenu?.classList.add('hidden');
    userMenuButton?.setAttribute('aria-expanded', 'false');
  }
  userMenuButton?.addEventListener('click', (event) => {
    event.stopPropagation();
    const isHidden = userMenu?.classList.toggle('hidden');
    userMenuButton.setAttribute('aria-expanded', isHidden ? 'false' : 'true');
  });
  document.getElementById('logout-button')?.addEventListener('click', logout);

  initIcons(mount);
}
