import { DocumentRecord, DocenteSummary, FilterState, KpiMetrics, MonthlyHistoricalData } from '../types';
import { MONTH_ORDER, normalizeMonth } from './dateHelpers';

export function filterRecords(records: DocumentRecord[], filters: FilterState): DocumentRecord[] {
  return records.filter(item => {
    // Filtro por Ano
    if (filters.ano !== 'ALL' && String(item.ano) !== filters.ano) {
      return false;
    }

    // Filtro por Mês
    if (filters.mes !== 'ALL' && item.mesNormalized !== normalizeMonth(filters.mes)) {
      return false;
    }

    // Filtro por Docente
    if (filters.docente !== 'ALL' && item.docente !== filters.docente) {
      return false;
    }

    // Filtro por Status
    if (filters.status !== 'ALL') {
      if (filters.status === 'NO_PRAZO' && item.status !== 'NO_PRAZO') return false;
      if (filters.status === 'FORA_DO_PRAZO' && item.status !== 'FORA_DO_PRAZO') return false;
      if (filters.status === 'PENDENTE' && item.status !== 'PENDENTE') return false;
      if (filters.status === 'ENTREGUE_GERAL' && item.entregue !== 1) return false;
    }

    // Busca textual livre
    if (filters.searchQuery && filters.searchQuery.trim() !== '') {
      const q = filters.searchQuery.toLowerCase();
      const matchDocente = item.docente.toLowerCase().includes(q);
      const matchEdocs = item.edocs.toLowerCase().includes(q);
      const matchMes = item.mes.toLowerCase().includes(q);
      const matchAno = String(item.ano).includes(q);
      if (!matchDocente && !matchEdocs && !matchMes && !matchAno) {
        return false;
      }
    }

    return true;
  });
}

export function calculateKpis(records: DocumentRecord[]): KpiMetrics {
  const totalRegistros = records.length;
  const uniqueDocentes = new Set(records.map(r => r.docente)).size;

  if (totalRegistros === 0) {
    return {
      totalDocentesUnicos: 0,
      totalRegistros: 0,
      totalEntreguesNoPrazo: 0,
      totalEntregues: 0,
      totalPendentes: 0,
      totalForaDoPrazo: 0,
      percentualNoPrazo: 0,
      percentualEntregue: 0,
      percentualPendente: 0,
      percentualForaDoPrazo: 0,
      taxaPontualidadeSobreEntregues: 0
    };
  }

  let totalEntreguesNoPrazo = 0;
  let totalEntregues = 0;
  let totalPendentes = 0;

  for (const r of records) {
    if (r.entregueNoPrazo === 1) totalEntreguesNoPrazo++;
    if (r.entregue === 1) totalEntregues++;
    if (r.pendentes === 1 || (r.entregue === 0 && r.entregueNoPrazo === 0)) totalPendentes++;
  }

  const totalForaDoPrazo = Math.max(0, totalEntregues - totalEntreguesNoPrazo);
  const percentualNoPrazo = (totalEntreguesNoPrazo / totalRegistros) * 100;
  const percentualEntregue = (totalEntregues / totalRegistros) * 100;
  const percentualPendente = (totalPendentes / totalRegistros) * 100;
  const percentualForaDoPrazo = (totalForaDoPrazo / totalRegistros) * 100;
  const taxaPontualidadeSobreEntregues = totalEntregues > 0 ? (totalEntreguesNoPrazo / totalEntregues) * 100 : 0;

  return {
    totalDocentesUnicos: uniqueDocentes,
    totalRegistros,
    totalEntreguesNoPrazo,
    totalEntregues,
    totalPendentes,
    totalForaDoPrazo,
    percentualNoPrazo,
    percentualEntregue,
    percentualPendente,
    percentualForaDoPrazo,
    taxaPontualidadeSobreEntregues
  };
}

export function summarizeDocentes(records: DocumentRecord[]): DocenteSummary[] {
  const map = new Map<string, {
    total: number;
    noPrazo: number;
    entregues: number;
    pendentes: number;
    edocs: Set<string>;
  }>();

  for (const r of records) {
    if (!map.has(r.docente)) {
      map.set(r.docente, {
        total: 0,
        noPrazo: 0,
        entregues: 0,
        pendentes: 0,
        edocs: new Set()
      });
    }

    const item = map.get(r.docente)!;
    item.total += 1;
    if (r.entregueNoPrazo === 1) item.noPrazo += 1;
    if (r.entregue === 1) item.entregues += 1;
    if (r.pendentes === 1 || (r.entregue === 0 && r.entregueNoPrazo === 0)) item.pendentes += 1;
    if (r.edocs) item.edocs.add(r.edocs);
  }

  const summaries: DocenteSummary[] = [];

  for (const [docente, data] of map.entries()) {
    const taxaEntregas = data.total > 0 ? (data.entregues / data.total) * 100 : 0;
    const taxaNoPrazo = data.total > 0 ? (data.noPrazo / data.total) * 100 : 0;
    const taxaPendencia = data.total > 0 ? (data.pendentes / data.total) * 100 : 0;

    let statusGeral: DocenteSummary['statusGeral'] = 'EXCELENTE';
    if (taxaPendencia > 30) {
      statusGeral = 'CRITICO';
    } else if (taxaPendencia > 0 || taxaNoPrazo < 70) {
      statusGeral = 'ATENCAO';
    } else if (taxaEntregas >= 90 && taxaNoPrazo >= 85) {
      statusGeral = 'EXCELENTE';
    } else {
      statusGeral = 'BOM';
    }

    summaries.push({
      docente,
      totalRegistros: data.total,
      entreguesNoPrazo: data.noPrazo,
      entreguesTotal: data.entregues,
      pendentes: data.pendentes,
      taxaEntregas,
      taxaNoPrazo,
      taxaPendencia,
      statusGeral,
      edocsList: Array.from(data.edocs)
    });
  }

  summaries.sort((a, b) => a.docente.localeCompare(b.docente, 'pt-BR', { sensitivity: 'base' }));

  return summaries;
}

export function getMonthlyHistoricalData(records: DocumentRecord[]): MonthlyHistoricalData[] {
  const map = new Map<string, {
    ano: number;
    mes: string;
    mesIndex: number;
    total: number;
    noPrazo: number;
    entregues: number;
    pendentes: number;
  }>();

  for (const r of records) {
    const key = `${r.ano}-${r.mesNormalized}`;
    const mIndex = MONTH_ORDER[r.mesNormalized] || 99;

    if (!map.has(key)) {
      map.set(key, {
        ano: r.ano,
        mes: r.mes,
        mesIndex: mIndex,
        total: 0,
        noPrazo: 0,
        entregues: 0,
        pendentes: 0
      });
    }

    const item = map.get(key)!;
    item.total += 1;
    if (r.entregueNoPrazo === 1) item.noPrazo += 1;
    if (r.entregue === 1) item.entregues += 1;
    if (r.pendentes === 1 || (r.entregue === 0 && r.entregueNoPrazo === 0)) item.pendentes += 1;
  }

  const list: MonthlyHistoricalData[] = [];

  for (const [_, item] of map.entries()) {
    const foraDoPrazo = Math.max(0, item.entregues - item.noPrazo);
    const taxaEntregas = item.total > 0 ? (item.entregues / item.total) * 100 : 0;
    const taxaNoPrazo = item.total > 0 ? (item.noPrazo / item.total) * 100 : 0;
    const taxaPendencia = item.total > 0 ? (item.pendentes / item.total) * 100 : 0;

    list.push({
      ano: item.ano,
      mes: item.mes,
      mesIndex: item.mesIndex,
      periodoLabel: `${item.mes.substring(0, 3)}/${String(item.ano).slice(2)}`,
      total: item.total,
      entreguesNoPrazo: item.noPrazo,
      entreguesTotal: item.entregues,
      pendentes: item.pendentes,
      foraDoPrazo,
      taxaEntregas,
      taxaNoPrazo,
      taxaPendencia
    });
  }

  list.sort((a, b) => {
    if (a.ano !== b.ano) return a.ano - b.ano;
    return a.mesIndex - b.mesIndex;
  });

  for (let i = 0; i < list.length; i++) {
    if (i > 0) {
      const prev = list[i - 1];
      list[i].variacaoEntregasMoM = list[i].taxaEntregas - prev.taxaEntregas;
      list[i].variacaoPrazoMoM = list[i].taxaNoPrazo - prev.taxaNoPrazo;
    } else {
      list[i].variacaoEntregasMoM = 0;
      list[i].variacaoPrazoMoM = 0;
    }
  }

  return list;
}
