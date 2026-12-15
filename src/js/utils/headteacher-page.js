import "../main.js";
import { mountAdminPage } from "../layouts/admin-layout.js";
import { HEADTEACHER_NAV_SECTIONS } from "../config/navigation.js";
import { DEMO_SCHOOL, HEADTEACHER_USER } from "../config/identity.js";

export function bootHeadteacherPage(config, renderContent) {
  mountAdminPage(
    {
      ...config,
      subtitle: config?.subtitle || 'Headteacher',
      user: HEADTEACHER_USER,
      navSections: HEADTEACHER_NAV_SECTIONS,
      home: '/headteacher/dashboard.html',
      school: DEMO_SCHOOL,
    },
    renderContent
  );
}
