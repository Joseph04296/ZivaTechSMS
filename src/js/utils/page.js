import "../main.js";
import { mountAdminPage } from "../layouts/admin-layout.js";

/**
 * Bootstraps an admin portal page with the shared layout.
 */
export function bootAdminPage(config, renderContent) {
  mountAdminPage(config, renderContent);
}

export { mountAdminPage };
