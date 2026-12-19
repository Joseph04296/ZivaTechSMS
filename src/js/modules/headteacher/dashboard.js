import { bootHeadteacherPage } from '../../utils/headteacher-page.js';
import { renderPageHeader } from '../../components/page-header.js';
import { renderStatCards } from '../../components/stat-card.js';
import { DEMO_SCHOOL } from '../../config/identity.js';
import { students } from '../../data/mock/students.js';
import { attendance } from '../../data/mock/attendance.js';
import { results } from '../../data/mock/results.js';
import { announcements } from '../../data/mock/communications.js';
import { examinations } from '../../data/mock/examinations.js';
import { initIcons } from '../../utils/icons.js';

function escapeHtml(value) {
  return String(value ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#039;');
}

function renderLists() {
  const mount = document.getElementById('page-content');
  if (!mount) return;

  const examRows = examinations.slice(0, 4).map((exam) => `
    <div class="flex items-start justify-between gap-4 py-3 border-b border-surface-border last:border-0">
      <div>
        <p class="text-sm font-medium text-ink-900">${escapeHtml(exam.name)}</p>
        <p class="text-xs text-ink-400 mt-0.5">${escapeHtml(exam.classes || exam.className || '')} · ${escapeHtml(exam.date || exam.startDate || '')}</p>
      </div>
      <span class="badge-gray">${escapeHtml(exam.status || 'Scheduled')}</span>
    </div>`).join('');

  const resultRows = results.slice(0, 4).map((row) => `
    <div class="flex items-start justify-between gap-4 py-3 border-b border-surface-border last:border-0">
      <div>
        <p class="text-sm font-medium text-ink-900">${escapeHtml(row.className)}</p>
        <p class="text-xs text-ink-400 mt-0.5">${escapeHtml(row.exam)} · ${escapeHtml(row.term)}</p>
      </div>
      <div class="text-right">
        <p class="text-sm font-semibold text-ink-900">${escapeHtml(row.passRate)}</p>
        <p class="text-xs text-ink-400">Pass rate</p>
      </div>
    </div>`).join('');

  const noticeRows = announcements.slice(0, 4).map((notice) => `
    <div class="flex items-start justify-between gap-4 py-3 border-b border-surface-border last:border-0">
      <div>
        <p class="text-sm font-medium text-ink-900">${escapeHtml(notice.title)}</p>
        <p class="text-xs text-ink-400 mt-0.5">${escapeHtml(notice.audience)} · ${escapeHtml(notice.date)}</p>
      </div>
      <span class="badge-brand">${escapeHtml(notice.status || 'Posted')}</span>
    </div>`).join('');

  mount.innerHTML = `
    <div class="card p-5 mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-l-4 border-brand-600">
      <div>
        <p class="text-[11px] font-semibold uppercase tracking-[0.14em] text-brand-700 mb-1">Operational ownership</p>
        <p class="text-sm font-semibold text-ink-900">Know who creates, approves and publishes each school record.</p>
        <p class="text-sm text-ink-500 mt-1">Accounts, fees, attendance, timetable, announcements, exam timetables and results are mapped in one place.</p>
      </div>
      <a href="/headteacher/workflow.html" class="btn-primary flex-shrink-0">Open workflow map</a>
    </div>

    <div class="grid grid-cols-1 xl:grid-cols-3 gap-6">
      <div class="card p-5">
        <div class="mb-4">
          <p class="text-sm font-semibold text-ink-900">Examinations</p>
          <p class="text-xs text-ink-400 mt-0.5">Schedule requiring oversight</p>
        </div>
        <div>${examRows}</div>
      </div>
      <div class="card p-5">
        <div class="mb-4">
          <p class="text-sm font-semibold text-ink-900">Recent results</p>
          <p class="text-xs text-ink-400 mt-0.5">Class performance summaries</p>
        </div>
        <div>${resultRows}</div>
      </div>
      <div class="card p-5">
        <div class="mb-4">
          <p class="text-sm font-semibold text-ink-900">Announcements</p>
          <p class="text-xs text-ink-400 mt-0.5">School communications</p>
        </div>
        <div>${noticeRows}</div>
      </div>
    </div>`;
}

function init() {
  bootHeadteacherPage({ title: 'Dashboard', subtitle: 'Headteacher' }, () => {
    const present = attendance.reduce((sum, r) => sum + (r.present || 0), 0);
    const totalMarked = attendance.reduce((sum, r) => sum + (r.present || 0) + (r.absent || 0) + (r.late || 0), 0) || 1;
    const attendanceRate = Math.round((present / totalMarked) * 100);
    const pendingResults = results.filter((r) => r.status !== 'Published').length;

    renderPageHeader('page-header', {
      title: 'School overview',
      subtitle: `Welcome back, ${DEMO_SCHOOL.name}`,
      description: 'Monitor academics, attendance and school performance.',
      dark: true,
      showSchool: false,
      actions: `
        <span class="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-white/10 border border-white/20 text-sm text-white">
          <span class="w-2 h-2 rounded-full bg-emerald-400"></span>
          <span>${DEMO_SCHOOL.term} · ${DEMO_SCHOOL.academicYear}</span>
        </span>`,
    });

    renderStatCards('stat-cards', [
      { label: 'Students', value: String(students.length), icon: 'graduation-cap', tone: 'brand', note: 'sample records' },
      { label: 'Attendance rate', value: `${attendanceRate}%`, icon: 'calendar-check', tone: 'emerald', note: 'sample records' },
      { label: 'Pending results', value: String(pendingResults), icon: 'award', tone: 'amber', note: 'needs review' },
      { label: 'Announcements', value: String(announcements.length), icon: 'megaphone', tone: 'sky', note: 'this term' },
    ]);

    renderLists();
    initIcons();
  });
}

init();
