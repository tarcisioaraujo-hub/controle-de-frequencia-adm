export interface DocumentRecord {
  id: string;
  ano: number;
  mes: string;
  mesNormalized: string;
  docente: string;
  edocs: string;
  entregueNoPrazo: number; // 1 ou 0
  entregue: number;        // 1 ou 0
  pendentes: number;       // 1 ou 0
  status: 'NO_PRAZO' | 'FORA_DO_PRAZO' | 'PENDENTE';
}

export interface FilterState {
  ano: string;         // 'ALL' ou ano específico
  mes: string;         // 'ALL' ou mês específico
  docente: string;     // 'ALL' ou docente específico
  status: string;      // 'ALL' | 'NO_PRAZO' | 'FORA_DO_PRAZO' | 'PENDENTE' | 'ENTREGUE_GERAL'
  searchQuery: string; // busca textual livre
}

export interface KpiMetrics {
  totalDocentesUnicos: number;
  totalRegistros: number;
  totalEntreguesNoPrazo: number;
  totalEntregues: number;
  totalPendentes: number;
  totalForaDoPrazo: number;
  percentualNoPrazo: number;
  percentualEntregue: number;
  percentualPendente: number;
  percentualForaDoPrazo: number;
  taxaPontualidadeSobreEntregues: number;
}

export interface DocenteSummary {
  docente: string;
  totalRegistros: number;
  entreguesNoPrazo: number;
  entreguesTotal: number;
  pendentes: number;
  taxaEntregas: number;
  taxaNoPrazo: number;
  taxaPendencia: number;
  statusGeral: 'EXCELENTE' | 'BOM' | 'ATENCAO' | 'CRITICO';
  edocsList: string[];
}

export interface MonthlyHistoricalData {
  ano: number;
  mes: string;
  mesIndex: number;
  periodoLabel: string;
  total: number;
  entreguesNoPrazo: number;
  entreguesTotal: number;
  pendentes: number;
  foraDoPrazo: number;
  taxaEntregas: number;
  taxaNoPrazo: number;
  taxaPendencia: number;
  variacaoEntregasMoM?: number;
  variacaoPrazoMoM?: number;
}

export interface ApiResponse<T = DocumentRecord[]> {
  success: boolean;
  records: T;
  total?: number;
  timestamp?: string;
  source?: string;
  lastUpdated?: Date;
  error?: string;
}

export type ViewTab = 'dashboard' | 'indicadores' | 'historico' | 'registros';
export type ThemeMode = 'clean' | 'dark';
