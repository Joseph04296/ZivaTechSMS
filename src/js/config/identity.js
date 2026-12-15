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

export const currentPeriodLabel = `${DEMO_SCHOOL.term} · ${DEMO_SCHOOL.academicYear}`;
