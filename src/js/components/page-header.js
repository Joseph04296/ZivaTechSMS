import { DEMO_SCHOOL } from '../config/identity.js';

export function renderPageHeader(
  mountId = 'page-header',
  { title, subtitle = '', description = '', actions = '', showSchool = true, dark = false } = {}
) {
  const el = document.getElementById(mountId);
  if (!el) return;

  if (dark) {
    el.innerHTML = `
      <section class="mb-6 relative overflow-hidden rounded-2xl bg-ink-950 text-white p-6 sm:p-8 shadow-card">
        <div class="pointer-events-none absolute -top-24 -right-16 w-72 h-72 rounded-full bg-brand-500/25 blur-3xl"></div>
        <div class="pointer-events-none absolute -bottom-20 right-24 w-56 h-56 rounded-full bg-brand-500/10 blur-3xl"></div>
        <div class="relative flex flex-col sm:flex-row sm:items-end sm:justify-between gap-5">
          <div>
            ${subtitle ? `<p class="text-[11px] font-semibold uppercase tracking-[0.18em] text-brand-300 mb-2">${subtitle}</p>` : ''}
            <h2 class="text-2xl sm:text-3xl font-bold tracking-tight">${title}</h2>
            ${description ? `<p class="mt-2 text-sm text-white/70 max-w-xl">${description}</p>` : ''}
            ${showSchool ? `<p class="mt-3 text-xs text-white/45">${DEMO_SCHOOL.name} · ${DEMO_SCHOOL.term} ${DEMO_SCHOOL.academicYear}</p>` : ''}
          </div>
          ${actions ? `<div class="flex items-center gap-2">${actions}</div>` : ''}
        </div>
      </section>`;
    return;
  }

  el.innerHTML = `
    <div class="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-6">
      <div>
        ${subtitle ? `<p class="text-[11px] font-semibold uppercase tracking-[0.14em] text-brand-700 mb-1">${subtitle}</p>` : ''}
        <h2 class="text-2xl font-bold text-ink-950 tracking-tight">${title}</h2>
        ${description ? `<p class="text-sm text-ink-500 mt-1">${description}</p>` : ''}
        ${showSchool ? `<p class="text-xs text-ink-400 mt-2">${DEMO_SCHOOL.name} · ${DEMO_SCHOOL.term} ${DEMO_SCHOOL.academicYear}</p>` : ''}
      </div>
      ${actions ? `<div class="flex items-center gap-2">${actions}</div>` : ''}
    </div>`;
}
