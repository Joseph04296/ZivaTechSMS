import { students as mockStudents } from '../data/mock/students.js';

const STORAGE_KEY = 'ziva_students_demo_v1';
const MIGRATION_KEY = 'ziva_students_demo_v2_seeded';

/** Students registered through the Admin portal, with mock data as the demo baseline. */
export function loadStudents() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return [...mockStudents];
    const parsed = JSON.parse(saved);
    if (!Array.isArray(parsed) || !parsed.length) return [...mockStudents];

    // One-time seed for browsers that saved the earlier, shorter sample list.
    if (!localStorage.getItem(MIGRATION_KEY)) {
      const knownIds = new Set(parsed.map((student) => student.id));
      const missing = mockStudents.filter((student) => !knownIds.has(student.id));
      localStorage.setItem(MIGRATION_KEY, '1');
      if (missing.length) {
        const merged = [...parsed, ...missing];
        saveStudents(merged);
        return merged;
      }
    }
    return parsed;
  } catch {
    return [...mockStudents];
  }
}

export function saveStudents(students) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(students));
    localStorage.setItem(MIGRATION_KEY, '1');
  } catch {
    // Demo persistence is optional; the in-memory list still works.
  }
}

export function resetStudents() {
  try {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(MIGRATION_KEY);
  } catch {
    // Ignore storage errors in private browser modes.
  }
  return [...mockStudents];
}

export function activeStudentsForClass(className) {
  return loadStudents().filter((student) => student.className === className && student.status === 'Active');
}

export function classNamesWithStudents() {
  const names = [...new Set(loadStudents().map((student) => student.className).filter(Boolean))];
  return names.sort((a, b) => a.localeCompare(b, 'en', { numeric: true }));
}
