import { initIcons } from '../utils/icons.js';

export function showModal({ title = '', body = '', confirmText = 'Save', onConfirm, footer } = {}) {
  const host = document.getElementById('modal-root') || document.body;
  const id = 'ziva-modal-' + Math.random().toString(36).slice(2);

  const wrapper = document.createElement('div');
  wrapper.className = 'fixed inset-0 z-50 hidden items-center justify-center p-4';
  wrapper.id = id;
  wrapper.innerHTML = `
    <div class="absolute inset-0 bg-ink-950/40 backdrop-blur-[2px]" data-modal-close></div>
    <div class="relative w-full max-w-lg card p-6 shadow-soft" role="dialog" aria-modal="true" aria-label="${title}">
      <div class="flex items-start justify-between gap-4 mb-5">
        <h3 class="text-base font-semibold text-ink-950">${title}</h3>
        <button class="btn-ghost px-2 py-2" data-modal-close aria-label="Close">
          <i data-lucide="x" class="w-5 h-5"></i>
        </button>
      </div>
      <div class="text-sm text-ink-700">${body}</div>
      <div class="mt-6 flex flex-wrap items-center justify-end gap-2">
        ${footer || `
          <button class="btn-secondary" data-modal-close>Cancel</button>
          <button class="btn-primary" data-modal-confirm>${confirmText}</button>`}
      </div>
    </div>`;

  host.appendChild(wrapper);
  wrapper.classList.remove('hidden');
  wrapper.classList.add('flex');
  initIcons(wrapper);

  const close = () => wrapper.remove();
  wrapper.querySelectorAll('[data-modal-close]').forEach((btn) => btn.addEventListener('click', close));
  wrapper.querySelector('[data-modal-confirm]')?.addEventListener('click', async () => {
    if (onConfirm && (await onConfirm(wrapper)) === false) return;
    close();
  });

  return { close, element: wrapper };
}
