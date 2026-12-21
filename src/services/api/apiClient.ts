import { API_URL, APP_CONFIG, SPREADSHEET_CSV_URL } from '../../config/env';
import { ApiResponse, DocumentRecord } from '../../types';
import { parseCSV, processRawRecords } from '../../utils/csvParser';

/**
 * Cliente central de comunicação com a API (Google Apps Script / Google Sheets)
 */

interface FetchOptions {
  timeoutMs?: number;
  forceRefresh?: boolean;
}

export async function fetchWithTimeout(url: string, options: RequestInit = {}, timeoutMs = APP_CONFIG.apiTimeoutMs): Promise<Response> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal
    });
    return response;
  } finally {
    clearTimeout(timeoutId);
  }
}

/**
 * Busca dados da API do Google Apps Script (Web App JSON)
 */
export async function fetchFromAppsScriptApi(apiUrl: string, options: FetchOptions = {}): Promise<ApiResponse<DocumentRecord[]>> {
  const separator = apiUrl.includes('?') ? '&' : '?';
  const urlWithCacheBuster = `${apiUrl}${separator}_t=${Date.now()}`;

  try {
    const response = await fetchWithTimeout(urlWithCacheBuster, {
      method: 'GET',
      headers: {
        'Accept': 'application/json, text/plain, */*'
      }
    }, options.timeoutMs);

    if (!response.ok) {
      throw new Error(`Erro HTTP ao consultar Apps Script: ${response.status} ${response.statusText}`);
    }

    const contentType = response.headers.get('content-type') || '';
    const text = await response.text();

    // Proteção contra retornos HTML de login ou autorização do Google
    if (text.trim().startsWith('<!DOCTYPE') || text.trim().startsWith('<html')) {
      throw new Error('A URL do Google Apps Script retornou uma página HTML em vez de JSON. Verifique se o Web App foi implantado como "Qualquer pessoa" (Anyone) com acesso público.');
    }

    let data: any;
    try {
      data = JSON.parse(text);
    } catch (parseErr) {
      throw new Error('Não foi possível converter a resposta do Apps Script em JSON válido.');
    }

    if (data && data.success === false) {
      throw new Error(data.error || 'Erro reportado pelo Google Apps Script.');
    }

    const recordsArray = Array.isArray(data) ? data : (data.records || []);
    
    // Normalização dos registros recebidos do Apps Script
    const normalizedRecords: DocumentRecord[] = recordsArray.map((r: any, idx: number) => ({
      id: r.id || `${r.ano || 2026}-${r.mes || ''}-${r.docente || ''}-${idx}`,
      ano: Number(r.ano) || 2026,
      mes: String(r.mes || '').trim().toUpperCase(),
      mesNormalized: String(r.mes || '').trim().toUpperCase(),
      docente: String(r.docente || '').trim().toUpperCase(),
      edocs: String(r.edocs || '').trim(),
      entregueNoPrazo: Number(r.entregueNoPrazo) === 1 ? 1 : 0,
      entregue: Number(r.entregue) === 1 ? 1 : 0,
      pendentes: Number(r.pendentes) === 1 ? 1 : 0,
      status: r.status === 'NO_PRAZO' ? 'NO_PRAZO' : (r.status === 'FORA_DO_PRAZO' ? 'FORA_DO_PRAZO' : 'PENDENTE')
    }));

    return {
      success: true,
      records: normalizedRecords,
      total: normalizedRecords.length,
      timestamp: data.timestamp || new Date().toISOString(),
      source: 'Google Apps Script API (Web App)',
      lastUpdated: new Date()
    };
  } catch (error: any) {
    return {
      success: false,
      records: [],
      error: error.message || 'Falha na requisição ao Google Apps Script.',
      source: 'Google Apps Script API'
    };
  }
}

/**
 * Busca dados diretamente da visualização pública do Google Sheets (CSV)
 */
export async function fetchFromGoogleSheetsCSV(csvUrl = SPREADSHEET_CSV_URL, options: FetchOptions = {}): Promise<ApiResponse<DocumentRecord[]>> {
  const separator = csvUrl.includes('?') ? '&' : '?';
  const urlWithCacheBuster = `${csvUrl}${separator}_t=${Date.now()}`;

  try {
    const response = await fetchWithTimeout(urlWithCacheBuster, {
      method: 'GET',
      headers: {
        'Accept': 'text/csv, text/plain, */*'
      }
    }, options.timeoutMs);

    if (!response.ok) {
      throw new Error(`Erro ao acessar planilha Google Sheets (${response.status}: ${response.statusText}).`);
    }

    const csvText = await response.text();

    if (!csvText || csvText.trim().length === 0) {
      throw new Error('A planilha retornou um documento vazio.');
    }

    // Se o Google redirecionar para tela de login
    if (csvText.includes('accounts.google.com') && csvText.includes('ServiceLogin')) {
      throw new Error('A planilha Google Sheets está restrita e exige login. Altere o compartilhamento para "Qualquer pessoa com o link pode ler".');
    }

    const rows = parseCSV(csvText);
    const { records, error } = processRawRecords(rows);

    if (error) {
      throw new Error(error);
    }

    return {
      success: true,
      records,
      total: records.length,
      timestamp: new Date().toISOString(),
      source: 'Google Sheets (CSV Direct Sync)',
      lastUpdated: new Date()
    };
  } catch (error: any) {
    return {
      success: false,
      records: [],
      error: error.message || 'Falha ao processar dados da planilha Google Sheets.',
      source: 'Google Sheets CSV'
    };
  }
}
