import { initIcons } from '../utils/icons.js';

export function renderStatCards(mountId, cards = []) {
  const el = document.getElementById(mountId);
  if (!el || !cards.length) return;

  el.innerHTML = cards.map((card) => {
    const icon = card.icon
      ? `<i data-lucide="${card.icon}" class="w-4 h-4 text-ink-800 flex-shrink-0"></i>`
      : '';

    const trendColor = card.trend === 'down' ? 'text-rose-700' : 'text-emerald-700';
    const trendIcon = card.trend === 'down' ? 'trending-down' : 'trending-up';
    const trend = card.change
      ? `<span class="inline-flex items-center gap-1 font-semibold ${trendColor}">
          <i data-lucide="${trendIcon}" class="w-3.5 h-3.5"></i>
          ${card.change}
        </span>`
      : '';

    const footer = (trend || card.note)
      ? `<div class="mt-2 flex flex-wrap items-center gap-x-2 text-xs">
          ${trend}
          ${card.note ? `<span class="text-ink-400">${card.note}</span>` : ''}
        </div>`
      : '';

    return `
      <div class="card p-5">
        <div class="flex items-center justify-between gap-3 mb-2">
          <p class="text-xs font-semibold text-ink-500">${card.label}</p>
          ${icon}
        </div>
        <p class="text-2xl font-bold tracking-tight tabular-nums ${card.accent || 'text-ink-950'}">${card.value}</p>
        ${footer}
      </div>`;
  }).join('');

  initIcons(el);
}
