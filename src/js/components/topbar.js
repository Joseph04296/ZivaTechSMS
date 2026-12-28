import { initIcons } from '../utils/icons.js';
import { logout } from '../utils/session.js';
import { DEMO_SCHOOL } from '../config/identity.js';

export function renderTopbar(
  mountId = 'topbar',
  { pageTitle = '', user = DEMO_SCHOOL.currentUser } = {}
) {
  const mount = document.getElementById(mountId);
  if (!mount) return;

  mount.innerHTML = `
    <header class="h-16 bg-white/85 backdrop-blur-sm border-b border-surface-border sticky top-0 z-20">
      <div class="h-full px-4 sm:px-6 flex items-center justify-between gap-3">
        <div class="flex items-center gap-2 min-w-0 flex-1">
          <button id="sidebar-open" class="lg:hidden p-2 -ml-2 rounded-lg text-ink-700 hover:bg-surface-muted" aria-label="Open menu">
            <i data-lucide="menu" class="w-5 h-5"></i>
          </button>

          <label class="hidden sm:flex items-center gap-2 bg-white border border-surface-border rounded-lg px-3 py-2 w-72 lg:w-96 shadow-sm">
            <i data-lucide="search" class="w-4 h-4 text-ink-300 flex-shrink-0"></i>
            <input
              type="search"
              placeholder="Search students, staff, invoices..."
              aria-label="Search ${pageTitle}"
              class="bg-transparent text-sm text-ink-900 placeholder:text-ink-300 outline-none w-full"
            />
            <kbd class="hidden lg:inline-flex items-center text-[10px] font-semibold text-ink-300 border border-surface-border rounded px-1.5 py-0.5">Ctrl K</kbd>
          </label>

          <button class="sm:hidden p-2.5 rounded-lg text-ink-700 hover:bg-surface-muted" aria-label="Search">
            <i data-lucide="search" class="w-5 h-5"></i>
          </button>
        </div>

        <div class="flex items-center gap-1 sm:gap-2 flex-shrink-0">
          <button class="hidden sm:inline-flex p-2.5 rounded-lg text-ink-700 hover:bg-surface-muted hover:text-ink-900" aria-label="Help">
            <i data-lucide="help-circle" class="w-5 h-5"></i>
          </button>
          <button class="hidden sm:inline-flex p-2.5 rounded-lg text-ink-700 hover:bg-surface-muted hover:text-ink-900" aria-label="Messages">
            <i data-lucide="message-square" class="w-5 h-5"></i>
          </button>
          <button class="relative p-2.5 rounded-lg text-ink-700 hover:bg-surface-muted hover:text-ink-900" aria-label="Notifications">
            <i data-lucide="bell" class="w-5 h-5"></i>
            <span class="absolute top-2 right-2 w-2 h-2 bg-brand-600 rounded-full ring-2 ring-white"></span>
          </button>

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
  document.addEventListener('click', (event) => {
    if (!userMenu?.contains(event.target) && !userMenuButton?.contains(event.target)) closeUserMenu();
  });
  document.getElementById('logout-button')?.addEventListener('click', logout);

  initIcons(mount);
}
