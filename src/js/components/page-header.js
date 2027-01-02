import { DEMO_SCHOOL } from '../config/identity.js';

export function renderPageHeader(
  mountId = 'page-header',
  { title, subtitle = '', description = '', actions = '', showSchool = true } = {}
) {
  const el = document.getElementById(mountId);
  if (!el) return;

  el.innerHTML = `
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
      <div>
        ${subtitle ? `<p class="text-xs text-ink-500 mb-0.5">${subtitle}</p>` : ''}
        <h2 class="text-2xl font-bold text-ink-950 tracking-tight">${title}</h2>
        ${description ? `<p class="text-sm text-ink-500 mt-0.5">${description}</p>` : ''}
        ${showSchool ? `<p class="text-xs text-ink-400 mt-2">${DEMO_SCHOOL.name} · ${DEMO_SCHOOL.term} ${DEMO_SCHOOL.academicYear}</p>` : ''}
      </div>
      ${actions ? `<div class="flex flex-wrap items-center gap-3">${actions}</div>` : ''}
    </div>`;
}
