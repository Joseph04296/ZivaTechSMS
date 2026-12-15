import { initIcons } from '../utils/icons.js';
import { renderSidebar } from '../components/sidebar.js';
import { renderTopbar } from '../components/topbar.js';
import { DEMO_SCHOOL } from '../config/identity.js';

/**
 * Shared administrator application shell.
 * Page HTML only provides mount points; components are mounted here.
 */
export function renderAdminLayout({ title, subtitle = 'Administration', user = DEMO_SCHOOL.currentUser } = {}) {
  renderSidebar('sidebar');
  renderTopbar('topbar', {
    pageTitle: title,
    user,
  });
  initIcons();
}

export function mountAdminPage(config, renderContent) {
  renderAdminLayout(config);
  if (typeof renderContent === 'function') renderContent();
  initIcons();
}
