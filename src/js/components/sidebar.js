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
        <a href="${item.href}" class="nav-link ${active ? 'active' : ''}" data-nav="${item.key}">
          <i data-lucide="${item.icon}" class="nav-icon"></i>
          <span>${item.label}</span>
        </a>`;
    }).join('');

    return `
      <div class="mb-5">
        <p class="px-3 mb-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-300">${section.label}</p>
        <nav class="space-y-0.5">${items}</nav>
      </div>`;
  }).join('');

  mount.innerHTML = `
    <aside id="sidebar-panel" class="fixed inset-y-0 left-0 z-40 w-[270px] bg-white border-r border-surface-border flex flex-col transform -translate-x-full lg:translate-x-0 transition-transform duration-200 ease-out">
      <div class="h-16 px-5 flex items-center justify-between border-b border-surface-border">
        <a href="${home}" class="flex items-center gap-3 group">
          <div class="w-9 h-9 rounded-xl bg-brand-600 text-white flex items-center justify-center shadow-sm">
            <span class="text-sm font-semibold tracking-tight">Z</span>
          </div>
          <div class="leading-tight">
            <p class="text-sm font-semibold text-ink-950 tracking-tight">Ziva Edu</p>
            <p class="text-[11px] text-ink-300 -mt-0.5">School platform</p>
          </div>
        </a>
        <button id="sidebar-close" class="lg:hidden p-2 -mr-2 rounded-lg text-ink-500 hover:bg-surface-muted" aria-label="Close menu">
          <i data-lucide="x" class="w-5 h-5"></i>
        </button>
      </div>

      <div class="flex-1 overflow-y-auto px-3 py-5">
        ${sectionsHtml}
      </div>

      <div class="p-4 border-t border-surface-border">
        <div class="flex items-center gap-3 px-2 py-2 rounded-xl bg-surface-muted/70">
          <div class="w-9 h-9 rounded-full bg-accent text-brand-700 flex items-center justify-center text-xs font-semibold flex-shrink-0">LB</div>
          <div class="min-w-0">
            <p class="text-sm font-semibold text-ink-900 truncate">${school.name}</p>
            <p class="text-[11px] text-ink-500 truncate">${school.term} · ${school.academicYear}</p>
          </div>
        </div>
      </div>
    </aside>
    <div id="sidebar-overlay" class="fixed inset-0 bg-ink-950/30 z-30 hidden lg:hidden"></div>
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
