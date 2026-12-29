import '../main.js';
import { mountAdminPage } from '../layouts/admin-layout.js';
import { STUDENT_NAV_SECTIONS } from '../config/navigation.js';
import { DEMO_SCHOOL, STUDENT_USER } from '../config/identity.js';

export function bootStudentPage(config, renderContent) {
  mountAdminPage(
    {
      ...config,
      subtitle: config?.subtitle || 'Student',
      user: STUDENT_USER,
      navSections: STUDENT_NAV_SECTIONS,
      home: '/student/dashboard.html',
      school: DEMO_SCHOOL,
    },
    renderContent
  );
}
