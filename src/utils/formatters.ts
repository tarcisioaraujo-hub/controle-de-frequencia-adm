export function formatPercent(value: number, decimals = 1): string {
  if (isNaN(value) || value === null || value === undefined) return '0.0%';
  return `${value.toFixed(decimals)}%`;
}

export function formatNumber(value: number): string {
  if (isNaN(value) || value === null || value === undefined) return '0';
  return new Intl.NumberFormat('pt-BR').format(value);
}

export function formatTime(date: Date | null): string {
  if (!date) return '--:--:--';
  return date.toLocaleTimeString('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  });
}

export function formatDate(date: Date | null): string {
  if (!date) return '--/--/----';
  return date.toLocaleDateString('pt-BR');
}
