import { bootTeacherPage } from '../../utils/teacher-page.js';
import { renderPageHeader } from '../../components/page-header.js';
import { renderStatCards } from '../../components/stat-card.js';
import { DEMO_SCHOOL, TEACHER_USER } from '../../config/identity.js';
import { loadStudents } from '../../utils/student-store.js';
import { timetable } from '../../data/mock/timetable.js';
import { examinations } from '../../data/mock/examinations.js';
import { results } from '../../data/mock/results.js';
import { announcements } from '../../data/mock/communications.js';
import { initIcons } from '../../utils/icons.js';

const ASSIGNED_CLASSES = ['Form 4A', 'Form 3A'];
const ASSIGNED_SUBJECT = 'Mathematics';

function escapeHtml(value) {
  return String(value ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#039;');
}

function init() {
  bootTeacherPage({ title: 'Dashboard', subtitle: 'Teacher' }, () => {
    const myStudents = loadStudents().filter((s) => ASSIGNED_CLASSES.includes(s.className));
    const myLessons = timetable.filter((t) => t.teacher === TEACHER_USER.name || ASSIGNED_CLASSES.includes(t.className));
    const myResults = results.filter((r) => ASSIGNED_CLASSES.includes(r.className));

    renderPageHeader('page-header', {
      title: 'My teaching overview',
      subtitle: `Welcome back, ${TEACHER_USER.shortName}`,
      description: `Your assigned classes, lessons and marking tasks for ${DEMO_SCHOOL.term}.`,
      dark: true,
      showSchool: false,
      actions: `
        <span class="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-white/10 border border-white/20 text-sm text-white">
          <span class="w-2 h-2 rounded-full bg-emerald-400"></span>
          <span>${ASSIGNED_SUBJECT} · ${ASSIGNED_CLASSES.join(', ')}</span>
        </span>`,
    });

    renderStatCards('stat-cards', [
      { label: 'My students', value: String(myStudents.length), icon: 'graduation-cap', tone: 'brand', note: 'assigned classes' },
      { label: 'Lessons', value: String(myLessons.length), icon: 'clock', tone: 'emerald', note: 'timetable entries' },
      { label: 'Exams', value: String(examinations.length), icon: 'file-text', tone: 'amber', note: 'school schedule' },
      { label: 'Result sets', value: String(myResults.length), icon: 'award', tone: 'sky', note: 'assigned classes' },
    ]);

    const mount = document.getElementById('page-content');
    mount.innerHTML = `
      <div class="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <div class="card p-5">
          <p class="text-sm font-semibold text-ink-900">Today's/next lessons</p>
          <p class="text-xs text-ink-400 mt-0.5 mb-4">From your timetable</p>
          <div>
            ${myLessons.slice(0, 5).map((t) => `
              <div class="flex items-start justify-between gap-4 py-3 border-b border-surface-border last:border-0">
                <div>
                  <p class="text-sm font-medium text-ink-900">${escapeHtml(t.subject || ASSIGNED_SUBJECT)}</p>
                  <p class="text-xs text-ink-400 mt-0.5">${escapeHtml(t.className || '')} · ${escapeHtml(t.day || '')} ${escapeHtml(t.time || t.period || '')}</p>
                </div>
                <span class="badge-gray">${escapeHtml(t.className || '')}</span>
              </div>`).join('') || '<p class="text-sm text-ink-400">No lessons found.</p>'}
          </div>
        </div>
        <div class="card p-5">
          <p class="text-sm font-semibold text-ink-900">Announcements</p>
          <p class="text-xs text-ink-400 mt-0.5 mb-4">School and class notices</p>
          <div>
            ${announcements.slice(0, 5).map((a) => `
              <div class="py-3 border-b border-surface-border last:border-0">
                <p class="text-sm font-medium text-ink-900">${escapeHtml(a.title)}</p>
                <p class="text-xs text-ink-400 mt-0.5">${escapeHtml(a.audience)} · ${escapeHtml(a.date)}</p>
              </div>`).join('')}
          </div>
        </div>
      </div>`;
    initIcons();
  });
}

init();
