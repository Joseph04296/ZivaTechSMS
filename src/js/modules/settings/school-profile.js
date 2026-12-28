import { bootAdminPage } from '../../utils/page.js';
import { schoolProfile } from '../../data/mock/school.js';
import { showModal } from '../../components/modal.js';
import { showToast } from '../../components/notifications.js';

const fields = [
  ['School name', schoolProfile.name],
  ['Registration number', schoolProfile.registrationNumber],
  ['School type', schoolProfile.type],
  ['Established', schoolProfile.established],
  ['Location', schoolProfile.location],
  ['Phone', schoolProfile.phone],
  ['Email', schoolProfile.email],
  ['Address', schoolProfile.address],
];

bootAdminPage({ title: 'School Profile', subtitle: 'School Setup' }, () => {
  const mount = document.getElementById('school-profile-content');
  mount.innerHTML = `
    <div class="card p-5 sm:p-6 lg:col-span-2">
      <div class="flex items-center justify-between mb-5">
        <div>
          <h3 class="text-base font-semibold text-ink-950">School details</h3>
          <p class="text-sm text-ink-500 mt-0.5">Shown on reports, receipts and official documents.</p>
        </div>
        <button id="edit-school" class="btn-secondary">
          <i data-lucide="settings" class="w-4 h-4"></i>
          Edit
        </button>
      </div>
      <dl class="grid grid-cols-1 sm:grid-cols-2 gap-4">
        ${fields.map(([label, value]) => `
          <div class="p-3 rounded-lg bg-surface-muted/60">
            <dt class="text-xs font-semibold uppercase tracking-wider text-ink-400">${label}</dt>
            <dd class="mt-1 text-sm font-medium text-ink-900">${value}</dd>
          </div>`).join('')}
      </dl>
    </div>
    <div class="card p-5 sm:p-6">
      <h3 class="text-base font-semibold text-ink-950">Current academic period</h3>
      <p class="text-sm text-ink-500 mt-1">Used as the default across all modules.</p>
      <div class="mt-5 space-y-3">
        <div class="p-4 rounded-xl border border-surface-border">
          <p class="text-xs text-ink-400">Academic year</p>
          <p class="mt-1 text-lg font-semibold text-ink-950">${schoolProfile.academicYear}</p>
        </div>
        <div class="p-4 rounded-xl border border-surface-border">
          <p class="text-xs text-ink-400">Current term</p>
          <p class="mt-1 text-lg font-semibold text-brand-700">${schoolProfile.term}</p>
        </div>
      </div>
    </div>`;

  document.getElementById('edit-school').addEventListener('click', () => {
    showModal({
      title: 'Edit school profile',
      body: '<p>Demo form. In the next stage this will save through the school settings API.</p>',
      confirmText: 'Save changes',
      onConfirm: () => showToast('School profile updated (demo)', 'success'),
    });
  });
});
