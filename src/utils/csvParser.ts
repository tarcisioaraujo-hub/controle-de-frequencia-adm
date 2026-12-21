import { DocumentRecord } from '../types';
import { normalizeKey, normalizeMonth } from './dateHelpers';

export function safeNumber(val: any): number {
  if (val === null || val === undefined) return 0;
  if (typeof val === 'number') return isNaN(val) ? 0 : val;
  const str = String(val).replace(/["']/g, '').trim();
  if (str === '' || str === '-' || str.toLowerCase() === 'null') return 0;
  const parsed = Number(str);
  return isNaN(parsed) ? 0 : parsed;
}

export function parseCSV(text: string): string[][] {
  const rows: string[][] = [];
  let currentRow: string[] = [];
  let currentVal = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    const nextChar = text[i + 1];

    if (char === '"') {
      if (inQuotes && nextChar === '"') {
        currentVal += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === ',' && !inQuotes) {
      currentRow.push(currentVal.trim());
      currentVal = '';
    } else if ((char === '\r' || char === '\n') && !inQuotes) {
      if (char === '\r' && nextChar === '\n') {
        i++;
      }
      currentRow.push(currentVal.trim());
      if (currentRow.some(cell => cell !== '')) {
        rows.push(currentRow);
      }
      currentRow = [];
      currentVal = '';
    } else {
      currentVal += char;
    }
  }

  if (currentVal || currentRow.length > 0) {
    currentRow.push(currentVal.trim());
    if (currentRow.some(cell => cell !== '')) {
      rows.push(currentRow);
    }
  }

  return rows;
}

export function processRawRecords(rows: string[][]): { records: DocumentRecord[]; error?: string } {
  if (!rows || rows.length < 2) {
    return { records: [], error: 'A planilha está vazia ou não contém dados suficientes.' };
  }

  const headerRow = rows[0].map(h => normalizeKey(h));

  const colAno = headerRow.findIndex(h => h === 'ano');
  const colMes = headerRow.findIndex(h => h === 'mes');
  const colDocente = headerRow.findIndex(h => h === 'servidor' || h === 'docente' || h === 'nome' || h === 'professor');
  const colEdocs = headerRow.findIndex(h => h.includes('edocs') || h.includes('edoc') || h.includes('registro'));
  const colPrazo = headerRow.findIndex(h => h.includes('prazo') || h.includes('entreguenoprazo'));
  const colEntregue = headerRow.findIndex(h => h === 'entregue' || (h.includes('entregue') && !h.includes('prazo')));
  const colPendente = headerRow.findIndex(h => h.includes('pendente') || h.includes('pendentes'));

  const missingCols: string[] = [];
  if (colAno === -1) missingCols.push('ANO');
  if (colMes === -1) missingCols.push('MES');
  if (colDocente === -1) missingCols.push('SERVIDOR');
  if (colPrazo === -1) missingCols.push('ENTREGUE NO PRAZO');
  if (colEntregue === -1) missingCols.push('ENTREGUE');
  if (colPendente === -1) missingCols.push('PENDENTES');

  if (missingCols.length > 0) {
    return {
      records: [],
      error: `Colunas obrigatórias não encontradas na base: ${missingCols.join(', ')}. Verifique os cabeçalhos da planilha.`
    };
  }

  const records: DocumentRecord[] = [];

  for (let i = 1; i < rows.length; i++) {
    const row = rows[i];
    if (!row || row.length === 0) continue;

    const rawAno = row[colAno]?.replace(/["']/g, '').trim();
    const rawMes = row[colMes]?.replace(/["']/g, '').trim().toUpperCase();
    const docente = row[colDocente]?.replace(/["']/g, '').trim().toUpperCase();
    const edocs = colEdocs !== -1 ? (row[colEdocs]?.replace(/["']/g, '').trim() || '') : '';

    if (!docente || !rawMes || !rawAno) continue;

    const ano = parseInt(rawAno, 10);
    if (isNaN(ano) || ano < 2000 || ano > 2100) continue;

    const entregueNoPrazo = safeNumber(row[colPrazo]) > 0 ? 1 : 0;
    const entregue = safeNumber(row[colEntregue]) > 0 ? 1 : 0;
    const pendentes = safeNumber(row[colPendente]) > 0 ? 1 : 0;

    let status: DocumentRecord['status'] = 'PENDENTE';
    if (entregueNoPrazo === 1) {
      status = 'NO_PRAZO';
    } else if (entregue === 1) {
      status = 'FORA_DO_PRAZO';
    } else {
      status = 'PENDENTE';
    }

    records.push({
      id: `${ano}-${rawMes}-${docente}-${i}`,
      ano,
      mes: rawMes,
      mesNormalized: normalizeMonth(rawMes),
      docente,
      edocs,
      entregueNoPrazo,
      entregue,
      pendentes,
      status
    });
  }

  return { records };
}
