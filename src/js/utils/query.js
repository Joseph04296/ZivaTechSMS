/** Read a single URL query parameter (used for cross-page search navigation). */
export function getQueryParam(name) {
  try {
    return new URLSearchParams(window.location.search).get(name)?.trim() || '';
  } catch {
    return '';
  }
}
