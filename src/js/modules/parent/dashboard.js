import { bootParentPage } from '../../utils/parent-page.js';
import { renderPageHeader } from '../../components/page-header.js';
import { renderStatCards } from '../../components/stat-card.js';
import { DEMO_SCHOOL, PARENT_USER } from '../../config/identity.js';
import { loadStudents } from '../../utils/student-store.js';
import { formatMWK } from '../../utils/currency.js';
import { results } from '../../data/mock/results.js';
import { announcements } from '../../data/mock/communications.js';
import { initIcons } from '../../utils/icons.js';

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function init() {
  bootParentPage({ title: 'Dashboard', subtitle: 'Parent/Guardian' }, () => {
    const children = loadStudents().filter((s) => s.guardian === PARENT_USER.name);
    const childClasses = [...new Set(children.map((s) => s.className))];
    const owing = children.reduce((sum, s) => sum + (s.feesBalance || 0), 0);
    const published = results.filter((r) => r.status === 'Published' && childClasses.includes(r.className));
    const notices = announcements.filter((a) => !a.audience.toLowerCase().includes('staff'));

    renderPageHeader('page-header', {
      title: 'Family overview',
      subtitle: `Welcome back, ${PARENT_USER.shortName}`,
      description: 'Your children’s enrolment, published results and fee balances.',
      dark: true,
      showSchool: false,
      actions: `
        <span class="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-white/10 border border-white/20 text-sm text-white">
          <span class="w-2 h-2 rounded-full bg-emerald-400"></span>
          <span>${DEMO_SCHOOL.term} · ${DEMO_SCHOOL.academicYear}</span>
        </span>`,
    });

    renderStatCards('stat-cards', [
      { label: 'Children', value: String(children.length), icon: 'users', tone: 'brand', note: 'registered' },
      { label: 'Fees owing', value: formatMWK(owing), icon: 'wallet', tone: 'amber', note: 'across children' },
      { label: 'Published results', value: String(published.length), icon: 'award', tone: 'emerald', note: 'child classes' },
      { label: 'Notices', value: String(notices.length), icon: 'megaphone', tone: 'sky', note: 'this term' },
    ]);

    const mount = document.getElementById('page-content');
    mount.innerHTML = `
      <div class="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <div class="card p-5">
          <div class="flex items-center justify-between gap-4 mb-4">
            <div>
              <p class="text-sm font-semibold text-ink-900">My children</p>
              <p class="text-xs text-ink-400 mt-0.5">Enrolment and fee balance</p>
            </div>
            <a href="/parent/finance.html" class="text-xs font-medium text-brand-700 hover:text-brand-800">View fees</a>
          </div>
          <div>
            ${children.map((child) => `
              <div class="flex items-start justify-between gap-4 py-3 border-b border-surface-border last:border-0">
                <div>
                  <p class="text-sm font-medium text-ink-900">${escapeHtml(child.name)}</p>
                  <p class="text-xs text-ink-400 mt-0.5">${escapeHtml(child.id)} · ${escapeHtml(child.className)} · ${escapeHtml(child.stream)}</p>
                </div>
                <span class="badge-${child.feesBalance > 0 ? 'amber' : 'green'}">${child.feesBalance > 0 ? formatMWK(child.feesBalance) : 'Cleared'}</span>
              </div>`).join('') || '<p class="text-sm text-ink-400">No linked student records.</p>'}
          </div>
        </div>
        <div class="card p-5">
          <p class="text-sm font-semibold text-ink-900">Announcements</p>
          <p class="text-xs text-ink-400 mt-0.5 mb-4">School and guardian notices</p>
          <div>
            ${notices.map((notice) => `
              <div class="py-3 border-b border-surface-border last:border-0">
                <p class="text-sm font-medium text-ink-900">${escapeHtml(notice.title)}</p>
                <p class="text-xs text-ink-400 mt-0.5">${escapeHtml(notice.audience)} · ${escapeHtml(notice.date)}</p>
              </div>`).join('')}
          </div>
        </div>
      </div>`;
    initIcons();
  });
}

init();
