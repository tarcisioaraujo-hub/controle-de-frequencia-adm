export const MONTH_ORDER: { [key: string]: number } = {
  'JANEIRO': 1, 'JAN': 1,
  'FEVEREIRO': 2, 'FEV': 2,
  'MARÇO': 3, 'MARCO': 3, 'MAR': 3,
  'ABRIL': 4, 'ABR': 4,
  'MAIO': 5, 'MAI': 5,
  'JUNHO': 6, 'JUN': 6,
  'JULHO': 7, 'JUL': 7,
  'AGOSTO': 8, 'AGO': 8,
  'SETEMBRO': 9, 'SET': 9,
  'OUTUBRO': 10, 'OUT': 10,
  'NOVEMBRO': 11, 'NOV': 11,
  'DEZEMBRO': 12, 'DEZ': 12,
};

export const MONTH_NAMES_FULL = [
  'JANEIRO', 'FEVEREIRO', 'MARÇO', 'ABRIL', 'MAIO', 'JUNHO',
  'JULHO', 'AGOSTO', 'SETEMBRO', 'OUTUBRO', 'NOVEMBRO', 'DEZEMBRO'
];

export function normalizeKey(str: string): string {
  if (!str) return '';
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')
    .trim();
}

export function normalizeMonth(monthStr: string): string {
  if (!monthStr) return '';
  return monthStr
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase()
    .trim();
}
