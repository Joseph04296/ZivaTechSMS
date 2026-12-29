import { defineConfig } from 'vite';
import { resolve } from 'path';

const schoolPages = [
  'dashboard',
  'students',
  'school-profile',
  'academic-years',
  'guardians',
  'staff',
  'academics',
  'attendance',
  'timetable',
  'examinations',
  'results',
  'finance',
  'communications',
  'settings',
];

const headteacherPages = [
  'dashboard',
  'students',
  'guardians',
  'staff',
  'academics',
  'attendance',
  'timetable',
  'examinations',
  'results',
  'communications',
];

const teacherPages = [
  'dashboard',
  'students',
  'academics',
  'attendance',
  'timetable',
  'examinations',
  'results',
  'communications',
];

const bursarPages = [
  'dashboard',
  'invoices',
  'payments',
  'fee-structure',
  'balances',
  'receipts',
  'communications',
];

const parentPages = [
  'dashboard',
  'results',
  'timetable',
  'finance',
  'communications',
];

const studentPages = [
  'dashboard',
  'results',
  'timetable',
  'communications',
];

export default defineConfig({
  root: '.',
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        ...Object.fromEntries(
          schoolPages.map((name) => [name, resolve(__dirname, `school/${name}.html`)])
        ),
        ...Object.fromEntries(
          headteacherPages.map((name) => [`headteacher-${name}`, resolve(__dirname, `headteacher/${name}.html`)])
        ),
        ...Object.fromEntries(
          teacherPages.map((name) => [`teacher-${name}`, resolve(__dirname, `teacher/${name}.html`)])
        ),
        ...Object.fromEntries(
          bursarPages.map((name) => [`bursar-${name}`, resolve(__dirname, `bursar/${name}.html`)])
        ),
        ...Object.fromEntries(
          parentPages.map((name) => [`parent-${name}`, resolve(__dirname, `parent/${name}.html`)])
        ),
        ...Object.fromEntries(
          studentPages.map((name) => [`student-${name}`, resolve(__dirname, `student/${name}.html`)])
        ),
      },
    },
  },
});
