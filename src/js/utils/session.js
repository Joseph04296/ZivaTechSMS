export function getSession() {
  try {
    const saved = localStorage.getItem('ziva_session');
    return saved ? JSON.parse(saved) : null;
  } catch {
    return null;
  }
}

export function saveSession(session) {
  try {
    localStorage.setItem('ziva_session', JSON.stringify(session));
  } catch {
    // Demo session persistence is optional.
  }
}

export function logout() {
  try {
    localStorage.removeItem('ziva_session');
  } catch {
    // Ignore storage errors; still navigate back to sign-in.
  }
  window.location.href = '/';
}
