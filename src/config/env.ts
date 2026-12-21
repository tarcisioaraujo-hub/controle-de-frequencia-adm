/// <reference types="vite/client" />

/**
 * Configuração centralizada de variáveis de ambiente do Frontend
 */

export const API_URL: string = (import.meta as any).env?.VITE_API_URL || '';

// Fallback institucional oficial FAMES (Google Sheets com parâmetros de exportação)
export const SPREADSHEET_ID = '15HF7yaipJwHvzy9Y5SbJAsBnfmsl_uDw9dtxQAIuHrg';
export const SPREADSHEET_GID = '0';
export const SPREADSHEET_CSV_URL = `https://docs.google.com/spreadsheets/d/${SPREADSHEET_ID}/gviz/tq?tqx=out:csv&gid=${SPREADSHEET_GID}`;
export const SPREADSHEET_DIRECT_EXPORT = `https://docs.google.com/spreadsheets/d/${SPREADSHEET_ID}/export?format=csv&gid=${SPREADSHEET_GID}`;

export const APP_CONFIG = {
  appName: 'Relatório de Frequência',
  institutionName: 'Faculdade de Música do Espírito Santo',
  institutionSubtitle: 'Governo do Estado do ES',
  apiTimeoutMs: 20000, // 20s para lidar com cold starts do Google Apps Script
  defaultPageSize: 25,
};
