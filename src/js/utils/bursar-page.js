import "../main.js";
import { mountAdminPage } from "../layouts/admin-layout.js";
import { BURSAR_NAV_SECTIONS } from "../config/navigation.js";
import { DEMO_SCHOOL, BURSAR_USER } from "../config/identity.js";

export function bootBursarPage(config, renderContent) {
  mountAdminPage(
    {
      ...config,
      subtitle: config?.subtitle || 'Bursar',
      user: BURSAR_USER,
      navSections: BURSAR_NAV_SECTIONS,
      home: '/bursar/dashboard.html',
      school: DEMO_SCHOOL,
    },
    renderContent
  );
}
