/**
 * Platform + school role model. Used for role-aware UI decisions.
 * Backend must enforce these permissions; this config is UI guidance only.
 */
export const ROLE_LAYERS = {
  platform: ['Ziva Super Admin'],
  school: ['School Administrator', 'Headteacher', 'Teacher', 'Bursar', 'Parent/Guardian', 'Student'],
};

export const MODULE_ACCESS = {
  dashboard: ['Ziva Super Admin', 'School Administrator', 'Headteacher', 'Teacher', 'Bursar', 'Parent/Guardian', 'Student'],
  students: ['Ziva Super Admin', 'School Administrator', 'Headteacher', 'Teacher'],
  guardians: ['Ziva Super Admin', 'School Administrator', 'Headteacher'],
  staff: ['Ziva Super Admin', 'School Administrator', 'Headteacher'],
  academics: ['Ziva Super Admin', 'School Administrator', 'Headteacher', 'Teacher'],
  attendance: ['Ziva Super Admin', 'School Administrator', 'Headteacher', 'Teacher'],
  examinations: ['Ziva Super Admin', 'School Administrator', 'Headteacher', 'Teacher'],
  results: ['Ziva Super Admin', 'School Administrator', 'Headteacher', 'Teacher', 'Parent/Guardian', 'Student'],
  timetable: ['Ziva Super Admin', 'School Administrator', 'Headteacher', 'Teacher', 'Parent/Guardian', 'Student'],
  finance: ['Ziva Super Admin', 'School Administrator', 'Bursar', 'Parent/Guardian'],
  communications: ['Ziva Super Admin', 'School Administrator', 'Headteacher', 'Teacher', 'Parent/Guardian', 'Student'],
  settings: ['Ziva Super Admin', 'School Administrator'],
};

export function canAccessModule(role, moduleKey) {
  return MODULE_ACCESS[moduleKey]?.includes(role) ?? false;
}
