/**
 * One consistent fictional demonstration identity used across every screen.
 * This is UI-only demo data, never backend configuration or credentials.
 */
export const DEMO_SCHOOL = {
  name: 'Likuni Boys Secondary School',
  shortName: 'Likuni Boys',
  type: 'Secondary School',
  location: 'Likuni, Lilongwe, Malawi',
  academicYear: '2025/2026',
  term: 'Term 2',
  currentUser: {
    name: 'Sarah Banda',
    shortName: 'Sarah',
    role: 'School Administrator',
    initials: 'SB',
    email: 'sarah.banda@likuniboys.edu.mw',
  },
};

export const DEMO_USERS = [
  {
    email: 'sarah.banda@likuniboys.edu.mw',
    password: 'password123',
    name: 'Sarah Banda',
    shortName: 'Sarah',
    role: 'School Administrator',
    initials: 'SB',
    home: '/school/dashboard.html',
  },
  {
    email: 'michael.phiri@likuniboys.edu.mw',
    password: 'password123',
    name: 'Michael Phiri',
    shortName: 'Michael',
    role: 'Headteacher',
    initials: 'MP',
    home: '/headteacher/dashboard.html',
  },
  {
    email: 'grace.moyo@likuniboys.edu.mw',
    password: 'password123',
    name: 'Grace Moyo',
    shortName: 'Grace',
    role: 'Teacher',
    initials: 'GM',
    home: '/teacher/dashboard.html',
  },
  {
    email: 'patrick.kumwenda@likuniboys.edu.mw',
    password: 'password123',
    name: 'Patrick Kumwenda',
    shortName: 'Patrick',
    role: 'Bursar',
    initials: 'PK',
    home: '/bursar/dashboard.html',
  },
  {
    email: 'james.banda@likuniboys.edu.mw',
    password: 'password123',
    name: 'James Banda',
    shortName: 'James',
    role: 'Parent/Guardian',
    initials: 'JB',
    home: '/parent/dashboard.html',
  },
  {
    email: 'chisomo.banda@likuniboys.edu.mw',
    password: 'password123',
    name: 'Chisomo Banda',
    shortName: 'Chisomo',
    role: 'Student',
    initials: 'CB',
    home: '/student/dashboard.html',
  },
];

export const HEADTEACHER_USER = {
  name: 'Michael Phiri',
  shortName: 'Michael',
  role: 'Headteacher',
  initials: 'MP',
  email: 'michael.phiri@likuniboys.edu.mw',
};

export const TEACHER_USER = {
  name: 'Grace Moyo',
  shortName: 'Grace',
  role: 'Teacher',
  initials: 'GM',
  email: 'grace.moyo@likuniboys.edu.mw',
};

export const BURSAR_USER = {
  name: 'Patrick Kumwenda',
  shortName: 'Patrick',
  role: 'Bursar',
  initials: 'PK',
  email: 'patrick.kumwenda@likuniboys.edu.mw',
};

export const PARENT_USER = {
  name: 'James Banda',
  shortName: 'James',
  role: 'Parent/Guardian',
  initials: 'JB',
  email: 'james.banda@likuniboys.edu.mw',
};

export const STUDENT_USER = {
  name: 'Chisomo Banda',
  shortName: 'Chisomo',
  role: 'Student',
  initials: 'CB',
  email: 'chisomo.banda@likuniboys.edu.mw',
  studentId: 'STU-2026-002',
  className: 'Form 4A',
  stream: 'Sciences',
};

export const currentPeriodLabel = `${DEMO_SCHOOL.term} · ${DEMO_SCHOOL.academicYear}`;
