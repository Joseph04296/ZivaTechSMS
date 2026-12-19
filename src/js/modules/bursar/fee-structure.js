import { bootBursarPage } from '../../utils/bursar-page.js';
import { renderSimpleTablePage, escapeHtml } from './shared.js';
import { APP } from '../../config/app-config.js';
import { formatMWK } from '../../utils/currency.js';

const FEES = [
  { level: 'Form 1', tuition: 150000, exam: 25000, other: 15000, total: 190000 },
  { level: 'Form 2', tuition: 150000, exam: 25000, other: 15000, total: 190000 },
  { level: 'Form 3', tuition: 160000, exam: 30000, other: 15000, total: 205000 },
  { level: 'Form 4', tuition: 160000, exam: 35000, other: 15000, total: 210000 },
];

function init() {
  bootBursarPage({ title: 'Fee Structure', subtitle: 'Bursar' }, () => {
    renderSimpleTablePage({
      title: 'Fee structure',
      description: `Approved school fee schedule for ${APP.currency}.`,
      note: 'Bursar-managed configuration (demo view)',
      stats: [
        { label: 'Levels', value: String(FEES.length), icon: 'book-open', tone: 'brand' },
        { label: 'Currency', value: APP.currency, icon: 'wallet', tone: 'emerald' },
      ],
      columns: [
        { key: 'level', label: 'Level' },
        { key: 'tuition', label: 'Tuition', align: 'right' },
        { key: 'exam', label: 'Exam', align: 'right' },
        { key: 'other', label: 'Other', align: 'right' },
        { key: 'total', label: 'Total', align: 'right' },
      ],
      rows: FEES.map((f) => ({
        level: `<span class="font-medium text-ink-900">${escapeHtml(f.level)}</span>`,
        tuition: formatMWK(f.tuition),
        exam: formatMWK(f.exam),
        other: formatMWK(f.other),
        total: `<span class="font-semibold text-ink-900">${formatMWK(f.total)}</span>`,
      })),
    });
  });
}

init();
