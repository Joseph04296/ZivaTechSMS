import { bootHeadteacherPage } from '../../utils/headteacher-page.js';
import { renderPageHeader } from '../../components/page-header.js';
import { initIcons } from '../../utils/icons.js';
import { workflows } from '../../data/mock/workflows.js';

function esc(value) {
  return String(value ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#039;');
}

function toneClass(tone) {
  if (tone === 'emerald') return 'bg-emerald-50 text-emerald-700';
  if (tone === 'amber') return 'bg-amber-50 text-amber-700';
  if (tone === 'sky') return 'bg-sky-50 text-sky-700';
  return 'bg-accent text-brand-700';
}

function init() {
  bootHeadteacherPage({ title: 'Workflow & Approvals', subtitle: 'Headteacher' }, () => {
    renderPageHeader('page-header', {
      title: 'Workflow & approvals',
      subtitle: 'Operational ownership',
      description: 'Where each school operation belongs, and what the headteacher reviews or approves.',
    });
    const statCards = document.getElementById('stat-cards');
    if (statCards) statCards.classList.add('hidden');

    const mount = document.getElementById('page-content');
    mount.innerHTML = `
      <div class="grid grid-cols-1 xl:grid-cols-2 gap-5">
        ${workflows.map((w) => `
          <div class="card p-5">
            <div class="flex items-start gap-3">
              <div class="w-10 h-10 rounded-xl ${toneClass(w.tone)} flex items-center justify-center flex-shrink-0">
                <i data-lucide="${esc(w.icon)}" class="w-5 h-5"></i>
              </div>
              <div class="min-w-0">
                <p class="font-semibold text-ink-900">${esc(w.question)}</p>
                <p class="text-xs text-ink-400 mt-1"><span class="font-medium text-ink-700">Owner:</span> ${esc(w.owner)}</p>
              </div>
            </div>
            <div class="mt-4 space-y-2 text-sm">
              <p><span class="font-medium text-ink-700">Where:</span> <span class="text-ink-500">${esc(w.where)}</span></p>
              <p><span class="font-medium text-ink-700">Flow:</span> <span class="text-ink-500">${esc(w.flow)}</span></p>
              <p class="pt-2 border-t border-surface-border"><span class="font-medium text-ink-700">Your role:</span> <span class="text-ink-500">${esc(w.headteacherRole)}</span></p>
              <p><span class="font-medium text-ink-700">Teacher role:</span> <span class="text-ink-500">${esc(w.teacherRole)}</span></p>
            </div>
          </div>`).join('')}
      </div>

      <div class="card p-5 mt-6">
        <div class="flex items-center gap-3 mb-4">
          <div class="w-10 h-10 rounded-xl bg-brand-50 text-brand-700 flex items-center justify-center">
            <i data-lucide="shield-check" class="w-5 h-5"></i>
          </div>
          <div>
            <p class="font-semibold text-ink-900">Approval principle</p>
            <p class="text-xs text-ink-400">Teachers create learning data; the Headteacher approves academic publication.</p>
          </div>
        </div>
        <p class="text-sm text-ink-500 leading-relaxed">This is UI guidance for the demo. The backend/API must enforce these boundaries so a role cannot bypass its workflow by changing the URL or calling an endpoint directly.</p>
      </div>`;

    initIcons();
  });
}

init();
