export function formatMWK(amount) {
  const n = Number(amount) || 0;
  return 'MWK ' + n.toLocaleString('en-MW');
}

export function formatMWKShort(amount) {
  const n = Number(amount) || 0;
  if (n >= 1000000) return 'MWK ' + (n / 1000000).toFixed(1).replace(/\.0$/, '') + 'M';
  if (n >= 1000) return 'MWK ' + (n / 1000).toFixed(1).replace(/\.0$/, '') + 'K';
  return 'MWK ' + n.toLocaleString('en-MW');
}
