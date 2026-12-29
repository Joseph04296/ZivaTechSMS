import { DEMO_USERS } from '../config/identity.js';

const STORAGE_KEY = 'ziva_users_demo_v1';
const MIGRATION_KEY = 'ziva_users_demo_v2_seeded';

function normalize(user) {
  return {
    name: user.name,
    shortName: user.shortName || (user.name || '').split(' ')[0] || 'User',
    email: String(user.email || '').toLowerCase(),
    password: user.password || 'password123',
    role: user.role,
    initials: user.initials || (user.name || 'U').split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase(),
    home: user.home,
    status: user.status || 'Active',
    lastActive: user.lastActive || '—',
  };
}

export function getDefaultUsers() {
  return DEMO_USERS.map((u) => normalize(u));
}

export function loadUsers() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return getDefaultUsers();
    const parsed = JSON.parse(saved);
    if (!Array.isArray(parsed) || !parsed.length) return getDefaultUsers();

    // One-time seed for browsers that saved the earlier 4-account list.
    if (!localStorage.getItem(MIGRATION_KEY)) {
      const known = new Set(parsed.map((u) => u.email));
      localStorage.setItem(MIGRATION_KEY, '1');
      const missing = getDefaultUsers().filter((u) => !known.has(u.email));
      if (missing.length) {
        const merged = [...parsed, ...missing].map(normalize);
        saveUsers(merged);
        return merged;
      }
    }
    return parsed.map(normalize);
  } catch {
    return getDefaultUsers();
  }
}

export function saveUsers(users) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(users.map(normalize)));
    localStorage.setItem(MIGRATION_KEY, '1');
  } catch {
    // Demo-only persistence.
  }
}

export function resetUsers() {
  try {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(MIGRATION_KEY);
  } catch {
    // ignore
  }
  return getDefaultUsers();
}

export function authenticate(email, password) {
  const user = loadUsers().find((u) => u.email === String(email || '').toLowerCase().trim() && u.password === password);
  if (!user || user.status !== 'Active') return null;
  return user;
}

export function homeForRole(role) {
  if (role === 'Headteacher') return '/headteacher/dashboard.html';
  if (role === 'Teacher') return '/teacher/dashboard.html';
  if (role === 'Bursar') return '/bursar/dashboard.html';
  if (role === 'Parent/Guardian') return '/parent/dashboard.html';
  if (role === 'Student') return '/student/dashboard.html';
  return '/school/dashboard.html';
}
