import { renderSimplePage } from '../shared/simple-page.js';
import { timetable, timetableStats } from '../../data/mock/timetable.js';

renderSimplePage({
  title: 'Timetable',
  subtitle: 'Academic Operations',
  description: 'Class timetables, lesson periods and teacher allocations.',
  cards: timetableStats,
  columns: [
    { key: 'className', label: 'Class', render: (r) => `<span class="font-semibold text-ink-900">${r.className}</span>` },
    { key: 'day', label: 'Day' },
    { key: 'period', label: 'Period' },
    { key: 'subject', label: 'Subject' },
    { key: 'teacher', label: 'Teacher' },
    { key: 'room', label: 'Room' },
  ],
  rows: timetable,
});
