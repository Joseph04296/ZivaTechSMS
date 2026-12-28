import { initIcons } from '../utils/icons.js';

const tones = {
  brand: { bg: 'bg-brand-50', text: 'text-brand-700', ring: 'ring-brand-100' },
  emerald: { bg: 'bg-emerald-50', text: 'text-emerald-700', ring: 'ring-emerald-100' },
  amber: { bg: 'bg-amber-50', text: 'text-amber-700', ring: 'ring-amber-100' },
  sky: { bg: 'bg-sky-50', text: 'text-sky-700', ring: 'ring-sky-100' },
};

export function renderStatCards(mountId, cards = []) {
  const el = document.getElementById(mountId);
  if (!el || !cards.length) return;

  el.innerHTML = cards.map((card) => {
    const tone = tones[card.tone] || tones.brand;
    const icon = card.icon
      ? `<div class="w-10 h-10 rounded-xl ${tone.bg} ${tone.text} ring-1 ${tone.ring} flex items-center justify-center flex-shrink-0">
          <i data-lucide="${card.icon}" class="w-5 h-5"></i>
        </div>`
      : '';

    const trendColor = card.trend === 'down' ? 'text-rose-600' : 'text-emerald-600';
    const trendIcon = card.trend === 'down' ? 'trending-down' : 'trending-up';
    const trend = card.change
      ? `<span class="inline-flex items-center gap-1 font-semibold ${trendColor}">
          <i data-lucide="${trendIcon}" class="w-3.5 h-3.5"></i>
          ${card.change}
        </span>`
      : '';

    const footer = (trend || card.note)
      ? `<div class="mt-4 flex items-center gap-2 text-xs">
          ${trend}
          ${card.note ? `<span class="text-ink-400">${card.note}</span>` : ''}
        </div>`
      : '';

    return `
      <div class="card p-5">
        <div class="flex items-start justify-between gap-3">
          <div>
            <p class="text-sm font-medium text-ink-500">${card.label}</p>
            <p class="mt-2 text-xl font-semibold tracking-tight ${card.accent || 'text-ink-950'}">${card.value}</p>
          </div>
          ${icon}
        </div>
        ${footer}
      </div>`;
  }).join('');

  initIcons(el);
}
