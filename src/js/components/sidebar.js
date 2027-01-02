import { initIcons } from '../utils/icons.js';
import { NAV_SECTIONS } from '../config/navigation.js';
import { DEMO_SCHOOL } from '../config/identity.js';

function normalisePath(p) {
  if (!p) return '/';
  return p.endsWith('/') ? p : p + '/';
}

function isActive(href) {
  const current = normalisePath(window.location.pathname).replace(/index\.html\/?$/, '');
  const target = normalisePath(href).replace(/index\.html\/?$/, '');
  return current === target || current === target + '/' || target === current + '/';
}

export function renderSidebar(mountId = 'sidebar', { sections = NAV_SECTIONS, home = '/school/dashboard.html', school = DEMO_SCHOOL } = {}) {
  const mount = document.getElementById(mountId);
  if (!mount) return;

  const sectionsHtml = sections.map((section) => {
    const items = section.items.map((item) => {
      const active = isActive(item.href);
      return `
        <a href="${item.href}" class="nav-link ${active ? 'active' : ''}" ${active ? 'aria-current="page"' : ''} data-nav="${item.key}">
          <i data-lucide="${item.icon}" class="nav-icon"></i>
          <span>${item.label}</span>
        </a>`;
    }).join('');

    return `
      <div class="mb-5">
        <p class="px-3 mb-1 text-2xs text-ink-500">${section.label}</p>
        <nav class="space-y-0.5">${items}</nav>
      </div>`;
  }).join('');

  mount.innerHTML = `
    <aside id="sidebar-panel" class="fixed inset-y-0 left-0 z-40 w-64 bg-surface border-r border-surface-border flex flex-col transform -translate-x-full lg:translate-x-0 transition-transform duration-200 ease-out">
      <div class="h-16 pl-6 pr-3 flex items-center justify-between">
        <a href="${home}" class="flex items-center gap-2.5">
          <img src="/brand/ziva-mark.svg" alt="" class="w-7 h-7" />
          <span class="text-base font-bold tracking-tight text-ink-900">Ziva Edu</span>
        </a>
        <button id="sidebar-close" class="lg:hidden p-2 rounded-lg text-ink-500 hover:bg-surface-muted" aria-label="Close menu">
          <i data-lucide="x" class="w-5 h-5"></i>
        </button>
      </div>

      <div class="flex-1 overflow-y-auto px-3 py-5">
        ${sectionsHtml}
      </div>

      <div class="p-4 border-t border-surface-border">
        <div class="px-2">
          <div class="min-w-0">
            <p class="text-sm font-semibold text-ink-900 truncate">${school.name}</p>
            <p class="text-2xs text-ink-500 truncate">${school.term} · ${school.academicYear}</p>
          </div>
        </div>
      </div>
    </aside>
    <div id="sidebar-overlay" class="fixed inset-0 bg-ink-950/60 z-30 hidden lg:hidden"></div>
  `;

  const panel = document.getElementById('sidebar-panel');
  const overlay = document.getElementById('sidebar-overlay');
  const closeBtn = document.getElementById('sidebar-close');

  function open() {
    panel.classList.remove('-translate-x-full');
    overlay.classList.remove('hidden');
  }
  function close() {
    panel.classList.add('-translate-x-full');
    overlay.classList.add('hidden');
  }

  closeBtn?.addEventListener('click', close);
  overlay?.addEventListener('click', close);
  window.__zivaOpenSidebar = open;
  window.__zivaCloseSidebar = close;

  initIcons(mount);
}
