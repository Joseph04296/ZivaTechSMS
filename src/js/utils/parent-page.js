import '../main.js';
import { mountAdminPage } from '../layouts/admin-layout.js';
import { PARENT_NAV_SECTIONS } from '../config/navigation.js';
import { DEMO_SCHOOL, PARENT_USER } from '../config/identity.js';

export function bootParentPage(config, renderContent) {
  mountAdminPage(
    {
      ...config,
      subtitle: config?.subtitle || 'Parent/Guardian',
      user: PARENT_USER,
      navSections: PARENT_NAV_SECTIONS,
      home: '/parent/dashboard.html',
      school: DEMO_SCHOOL,
    },
    renderContent
  );
}
