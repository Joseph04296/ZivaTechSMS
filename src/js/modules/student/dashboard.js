import { bootStudentPage } from '../../utils/student-page.js';
import { renderPageHeader } from '../../components/page-header.js';
import { renderStatCards } from '../../components/stat-card.js';
import { DEMO_SCHOOL, STUDENT_USER } from '../../config/identity.js';
import { loadStudents } from '../../utils/student-store.js';
import { formatMWK } from '../../utils/currency.js';
import { timetable } from '../../data/mock/timetable.js';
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
  bootStudentPage({ title: 'Dashboard', subtitle: 'Student' }, () => {
    const me = loadStudents().find((s) => s.id === STUDENT_USER.studentId);
    const className = me?.className || STUDENT_USER.className;
    const lessons = timetable.filter((t) => t.className === className);
    const published = results.filter((r) => r.status === 'Published' && r.className === className);
    const notices = announcements.filter((a) => !a.audience.toLowerCase().includes('staff'));

    renderPageHeader('page-header', {
      title: 'My school day',
      subtitle: `Welcome back, ${STUDENT_USER.shortName}`,
      description: `Your lessons, results and school notices for ${DEMO_SCHOOL.term}.`,
      dark: true,
      showSchool: false,
      actions: `
        <span class="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-white/10 border border-white/20 text-sm text-white">
          <span class="w-2 h-2 rounded-full bg-emerald-400"></span>
          <span>${escapeHtml(className)} · ${escapeHtml(me?.stream || STUDENT_USER.stream)}</span>
        </span>`,
    });

    renderStatCards('stat-cards', [
      { label: 'My lessons', value: String(lessons.length), icon: 'clock', tone: 'brand', note: 'this timetable' },
      { label: 'Published results', value: String(published.length), icon: 'award', tone: 'emerald', note: 'my class' },
      { label: 'Fees balance', value: formatMWK(me?.feesBalance || 0), icon: 'wallet', tone: 'amber', note: 'my account' },
      { label: 'Notices', value: String(notices.length), icon: 'megaphone', tone: 'sky', note: 'this term' },
    ]);

    const mount = document.getElementById('page-content');
    mount.innerHTML = `
      <div class="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <div class="card p-5">
          <div class="flex items-center justify-between gap-4 mb-4">
            <div>
              <p class="text-sm font-semibold text-ink-900">My lessons</p>
              <p class="text-xs text-ink-400 mt-0.5">From the ${escapeHtml(className)} timetable</p>
            </div>
            <a href="/student/timetable.html" class="text-xs font-medium text-brand-700 hover:text-brand-800">Full timetable</a>
          </div>
          <div>
            ${lessons.map((t) => `
              <div class="flex items-start justify-between gap-4 py-3 border-b border-surface-border last:border-0">
                <div>
                  <p class="text-sm font-medium text-ink-900">${escapeHtml(t.subject)}</p>
                  <p class="text-xs text-ink-400 mt-0.5">${escapeHtml(t.day)} · ${escapeHtml(t.period)} · ${escapeHtml(t.room)}</p>
                </div>
                <span class="badge-gray">${escapeHtml(t.teacher)}</span>
              </div>`).join('') || '<p class="text-sm text-ink-400">No lessons found.</p>'}
          </div>
        </div>
        <div class="card p-5">
          <p class="text-sm font-semibold text-ink-900">Announcements</p>
          <p class="text-xs text-ink-400 mt-0.5 mb-4">School notices</p>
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
