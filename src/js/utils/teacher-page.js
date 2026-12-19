import "../main.js";
import { mountAdminPage } from "../layouts/admin-layout.js";
import { TEACHER_NAV_SECTIONS } from "../config/navigation.js";
import { DEMO_SCHOOL, TEACHER_USER } from "../config/identity.js";

export function bootTeacherPage(config, renderContent) {
  mountAdminPage(
    {
      ...config,
      subtitle: config?.subtitle || 'Teacher',
      user: TEACHER_USER,
      navSections: TEACHER_NAV_SECTIONS,
      home: '/teacher/dashboard.html',
      school: DEMO_SCHOOL,
    },
    renderContent
  );
}
