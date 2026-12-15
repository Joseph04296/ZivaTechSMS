export function number(value) {
  return Number(value || 0).toLocaleString('en-MW');
}

export function percent(value) {
  return `${Number(value || 0).toFixed(1)}%`;
}
