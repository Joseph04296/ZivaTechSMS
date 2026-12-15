import { DEMO_SCHOOL } from '../../config/identity.js';

export const schoolProfile = {
  ...DEMO_SCHOOL,
  registrationNumber: 'SEC-MW-0118',
  established: 1984,
  phone: '+265 751 234 567',
  email: 'admin@likuniboys.edu.mw',
  address: 'P.O. Box 118, Likuni, Lilongwe',
};

export const academicYears = [
  { year: '2025/2026', terms: ['Term 1', 'Term 2', 'Term 3'], current: true },
  { year: '2024/2025', terms: ['Term 1', 'Term 2', 'Term 3'], current: false },
];

export const classes = [
  { name: 'Form 1A', level: 'Form 1', stream: 'General', classTeacher: 'Ms. Linda Moyo', capacity: 60, enrolled: 58 },
  { name: 'Form 1B', level: 'Form 1', stream: 'General', classTeacher: 'Mr. John Mkandawire', capacity: 60, enrolled: 56 },
  { name: 'Form 2A', level: 'Form 2', stream: 'General', classTeacher: 'Mr. George Banda', capacity: 60, enrolled: 60 },
  { name: 'Form 2B', level: 'Form 2', stream: 'General', classTeacher: 'Mrs. Rose Phiri', capacity: 60, enrolled: 54 },
  { name: 'Form 3A', level: 'Form 3', stream: 'Sciences', classTeacher: 'Mr. Peter Tembo', capacity: 56, enrolled: 52 },
  { name: 'Form 3B', level: 'Form 3', stream: 'Humanities', classTeacher: 'Mrs. Grace Kaunda', capacity: 56, enrolled: 48 },
  { name: 'Form 4A', level: 'Form 4', stream: 'Sciences', classTeacher: 'Mrs. Mary Phiri', capacity: 52, enrolled: 48 },
  { name: 'Form 4B', level: 'Form 4', stream: 'Humanities', classTeacher: 'Mr. Hastings Zulu', capacity: 52, enrolled: 46 },
];

export const subjects = [
  { name: 'Mathematics', department: 'Sciences', levels: ['Form 1', 'Form 2', 'Form 3', 'Form 4'], code: 'MATH' },
  { name: 'English Language', department: 'Languages', levels: ['Form 1', 'Form 2', 'Form 3', 'Form 4'], code: 'ENG' },
  { name: 'Chichewa', department: 'Languages', levels: ['Form 1', 'Form 2', 'Form 3', 'Form 4'], code: 'CHI' },
  { name: 'Biology', department: 'Sciences', levels: ['Form 2', 'Form 3', 'Form 4'], code: 'BIO' },
  { name: 'Chemistry', department: 'Sciences', levels: ['Form 3', 'Form 4'], code: 'CHEM' },
  { name: 'Physics', department: 'Sciences', levels: ['Form 3', 'Form 4'], code: 'PHY' },
  { name: 'History', department: 'Humanities', levels: ['Form 1', 'Form 2', 'Form 3', 'Form 4'], code: 'HIST' },
  { name: 'Geography', department: 'Humanities', levels: ['Form 1', 'Form 2', 'Form 3', 'Form 4'], code: 'GEOG' },
];

export const streams = ['General', 'Sciences', 'Humanities'];
