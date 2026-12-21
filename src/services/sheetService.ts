/**
 * Arquivo de retrocompatibilidade - Todas as chamadas foram migradas para src/services/api e src/utils
 */
export * from '../config/env';
export * from '../types';
export * from '../utils/calculations';
export * from '../utils/csvParser';
export * from '../utils/dateHelpers';
export * from '../utils/exportHelpers';
export * from '../utils/formatters';
export * from './api';

import { getDashboardData } from './api';
import { DocumentRecord } from '../types';

export async function fetchSpreadsheetData(): Promise<{ records: DocumentRecord[]; lastUpdated: Date | null; error?: string }> {
  const result = await getDashboardData();
  return {
    records: result.records,
    lastUpdated: result.lastUpdated || new Date(),
    error: result.error
  };
}
