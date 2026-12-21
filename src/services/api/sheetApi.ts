import { API_URL, SPREADSHEET_CSV_URL } from '../../config/env';
import { ApiResponse, DocumentRecord } from '../../types';
import { fetchFromAppsScriptApi, fetchFromGoogleSheetsCSV } from './apiClient';

/**
 * Serviço de API de Dados Unificado
 * Responsável por obter os registros de frequência com estratégia prioritária:
 * 1. Google Apps Script Web App (se VITE_API_URL estiver definida)
 * 2. Fallback transparente para o Google Sheets CSV Oficial
 */
export async function getDashboardData(customUrl?: string): Promise<ApiResponse<DocumentRecord[]>> {
  const targetApiUrl = customUrl || API_URL;

  // Se houver uma URL de API configurada
  if (targetApiUrl && targetApiUrl.trim() !== '') {
    const apiResult = await fetchFromAppsScriptApi(targetApiUrl);
    if (apiResult.success && apiResult.records.length > 0) {
      return apiResult;
    }
    console.warn('Tentativa via VITE_API_URL falhou ou retornou sem dados. Realizando fallback para Google Sheets direto.', apiResult.error);
  }

  // Fallback para leitura do Google Sheets direto
  const sheetsResult = await fetchFromGoogleSheetsCSV(SPREADSHEET_CSV_URL);
  return sheetsResult;
}
