export const dashboardStats = [
  { key: 'students', label: 'Total students', value: '684', change: '+2.4%', trend: 'up', note: 'from last term', icon: 'graduation-cap', tone: 'brand' },
  { key: 'staff', label: 'Teaching staff', value: '42', change: '+2', trend: 'up', note: 'new this term', icon: 'briefcase', tone: 'emerald' },
  { key: 'attendance', label: 'Attendance today', value: '95.8%', change: '-0.6%', trend: 'down', note: 'vs yesterday', icon: 'calendar-check', tone: 'amber' },
  { key: 'fees', label: 'Fees collected', value: 'MWK 18.4M', change: '+12%', trend: 'up', note: 'this term', icon: 'wallet', tone: 'sky' },
];

export const feeCollection = {
  labels: ['Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr'],
  collected: [2.1, 3.4, 2.8, 1.6, 4.2, 3.8, 0.5, 0],
  target: [2.5, 2.5, 2.5, 2.5, 2.5, 2.5, 2.5, 2.5],
};

export const enrollmentByLevel = {
  labels: ['Form 1', 'Form 2', 'Form 3', 'Form 4'],
  values: [182, 176, 168, 158],
};

export const recentStudents = [
  { name: 'Thandiwe Soko', className: 'Form 1A', date: '13 Jan 2026', status: 'Active' },
  { name: 'Blessings Gondwe', className: 'Form 2B', date: '13 Jan 2026', status: 'Active' },
  { name: 'Wezzie Kaunda', className: 'Form 1B', date: '12 Jan 2026', status: 'Active' },
  { name: 'Madalitso Phiri', className: 'Form 3A', date: '10 Jan 2026', status: 'Pending' },
  { name: 'Tiwonge Hara', className: 'Form 4B', date: '09 Jan 2026', status: 'Active' },
];

export const upcomingEvents = [
  { day: '18', month: 'MAR', title: 'Mid-term examinations begin', meta: 'Forms 1-4 · 08:00' },
  { day: '22', month: 'MAR', title: 'PTA meeting', meta: 'Main hall · 14:00' },
  { day: '04', month: 'APR', title: 'End of Term 2', meta: 'School closes' },
];

export const notices = [
  { title: 'Term 2 fee reminders sent', time: '20 min ago', tone: 'brand' },
  { title: 'Form 4 mock results published', time: '2 hours ago', tone: 'green' },
  { title: 'Attendance report ready (Week 10)', time: 'Yesterday', tone: 'amber' },
];
