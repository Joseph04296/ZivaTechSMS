export function showToast(message, tone = 'success') {
  const root = document.getElementById('toast-root') || (() => {
    const el = document.createElement('div');
    el.id = 'toast-root';
    el.className = 'fixed bottom-5 right-5 z-50 flex flex-col gap-2';
    document.body.appendChild(el);
    return el;
  })();

  const colors = {
    success: 'bg-emerald-600',
    error: 'bg-rose-600',
    info: 'bg-brand-600',
  };

  const toast = document.createElement('div');
  toast.className = `px-4 py-3 rounded-lg text-white text-sm shadow-soft ${colors[tone] || colors.info}`;
  toast.textContent = message;
  root.appendChild(toast);
  setTimeout(() => toast.remove(), 3500);
}
