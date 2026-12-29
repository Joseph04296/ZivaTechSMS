/**
 * Sidebar navigation sources.
 * All links are actual Vite page paths.
 */
export const NAV_SECTIONS = [
  {
    label: 'Main',
    items: [
      { key: 'dashboard', label: 'Dashboard', icon: 'layout-dashboard', href: '/school/dashboard.html' },
      { key: 'students', label: 'Students', icon: 'graduation-cap', href: '/school/students.html' },
      { key: 'guardians', label: 'Guardians', icon: 'users', href: '/school/guardians.html' },
      { key: 'staff', label: 'Staff', icon: 'briefcase', href: '/school/staff.html' },
    ],
  },
  {
    label: 'School Setup',
    items: [
      { key: 'school-profile', label: 'School Profile', icon: 'settings', href: '/school/school-profile.html' },
      { key: 'academic-years', label: 'Academic Years', icon: 'calendar-check', href: '/school/academic-years.html' },
      { key: 'academics', label: 'Classes & Subjects', icon: 'book-open', href: '/school/academics.html' },
    ],
  },
  {
    label: 'Academic Operations',
    items: [
      { key: 'attendance', label: 'Attendance', icon: 'calendar-check', href: '/school/attendance.html' },
      { key: 'timetable', label: 'Timetable', icon: 'clock', href: '/school/timetable.html' },
      { key: 'examinations', label: 'Examinations', icon: 'file-text', href: '/school/examinations.html' },
      { key: 'results', label: 'Results', icon: 'award', href: '/school/results.html' },
    ],
  },
  {
    label: 'Operations',
    items: [
      { key: 'finance', label: 'Fees & Finance', icon: 'wallet', href: '/school/finance.html' },
      { key: 'communications', label: 'Communications', icon: 'megaphone', href: '/school/communications.html' },
      { key: 'settings', label: 'Settings & Users', icon: 'settings', href: '/school/settings.html' },
    ],
  },
];

export const HEADTEACHER_NAV_SECTIONS = [
  {
    label: 'Main',
    items: [
      { key: 'dashboard', label: 'Dashboard', icon: 'layout-dashboard', href: '/headteacher/dashboard.html' },
      { key: 'students', label: 'Students', icon: 'graduation-cap', href: '/headteacher/students.html' },
      { key: 'guardians', label: 'Guardians', icon: 'users', href: '/headteacher/guardians.html' },
      { key: 'staff', label: 'Staff', icon: 'briefcase', href: '/headteacher/staff.html' },
    ],
  },
  {
    label: 'Academics',
    items: [
      { key: 'academics', label: 'Classes & Subjects', icon: 'book-open', href: '/headteacher/academics.html' },
      { key: 'attendance', label: 'Attendance', icon: 'calendar-check', href: '/headteacher/attendance.html' },
      { key: 'timetable', label: 'Timetable', icon: 'clock', href: '/headteacher/timetable.html' },
      { key: 'examinations', label: 'Examinations', icon: 'file-text', href: '/headteacher/examinations.html' },
      { key: 'results', label: 'Results', icon: 'award', href: '/headteacher/results.html' },
    ],
  },
  {
    label: 'Operations',
    items: [
      { key: 'communications', label: 'Communications', icon: 'megaphone', href: '/headteacher/communications.html' },
    ],
  },
];

export const TEACHER_NAV_SECTIONS = [
  {
    label: 'Main',
    items: [
      { key: 'dashboard', label: 'Dashboard', icon: 'layout-dashboard', href: '/teacher/dashboard.html' },
      { key: 'students', label: 'My Students', icon: 'graduation-cap', href: '/teacher/students.html' },
      { key: 'academics', label: 'Classes & Subjects', icon: 'book-open', href: '/teacher/academics.html' },
    ],
  },
  {
    label: 'Teaching',
    items: [
      { key: 'attendance', label: 'Attendance', icon: 'calendar-check', href: '/teacher/attendance.html' },
      { key: 'timetable', label: 'My Timetable', icon: 'clock', href: '/teacher/timetable.html' },
      { key: 'examinations', label: 'Examinations', icon: 'file-text', href: '/teacher/examinations.html' },
      { key: 'results', label: 'Results', icon: 'award', href: '/teacher/results.html' },
    ],
  },
  {
    label: 'Communication',
    items: [
      { key: 'communications', label: 'Announcements', icon: 'megaphone', href: '/teacher/communications.html' },
    ],
  },
];

export const BURSAR_NAV_SECTIONS = [
  {
    label: 'Main',
    items: [
      { key: 'dashboard', label: 'Dashboard', icon: 'layout-dashboard', href: '/bursar/dashboard.html' },
      { key: 'invoices', label: 'Invoices', icon: 'file-text', href: '/bursar/invoices.html' },
      { key: 'payments', label: 'Payments', icon: 'wallet', href: '/bursar/payments.html' },
    ],
  },
  {
    label: 'Finance',
    items: [
      { key: 'fee-structure', label: 'Fee Structure', icon: 'settings', href: '/bursar/fee-structure.html' },
      { key: 'balances', label: 'Balances', icon: 'graduation-cap', href: '/bursar/balances.html' },
      { key: 'receipts', label: 'Receipts', icon: 'file-text', href: '/bursar/receipts.html' },
      { key: 'communications', label: 'Notices', icon: 'megaphone', href: '/bursar/communications.html' },
    ],
  },
];

export const PARENT_NAV_SECTIONS = [
  {
    label: 'Main',
    items: [
      { key: 'dashboard', label: 'Dashboard', icon: 'layout-dashboard', href: '/parent/dashboard.html' },
      { key: 'results', label: 'Results', icon: 'award', href: '/parent/results.html' },
      { key: 'timetable', label: 'Timetable', icon: 'clock', href: '/parent/timetable.html' },
    ],
  },
  {
    label: 'School Life',
    items: [
      { key: 'finance', label: 'Fees & Invoices', icon: 'wallet', href: '/parent/finance.html' },
      { key: 'communications', label: 'Announcements', icon: 'megaphone', href: '/parent/communications.html' },
    ],
  },
];

export const STUDENT_NAV_SECTIONS = [
  {
    label: 'Main',
    items: [
      { key: 'dashboard', label: 'Dashboard', icon: 'layout-dashboard', href: '/student/dashboard.html' },
      { key: 'results', label: 'Results', icon: 'award', href: '/student/results.html' },
      { key: 'timetable', label: 'My Timetable', icon: 'clock', href: '/student/timetable.html' },
    ],
  },
  {
    label: 'School Life',
    items: [
      { key: 'communications', label: 'Announcements', icon: 'megaphone', href: '/student/communications.html' },
    ],
  },
];
