import React, { useMemo, useState } from 'react';
import { Doughnut } from 'react-chartjs-2';
import {
  ArrowDownRight,
  ArrowUpRight,
  Award,
  CheckCircle,
  Clock,
  PieChart as PieIcon,
  Search,
  TrendingUp,
  Users,
  ShieldCheck,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import '../components/ChartSetup';
import { DocenteSummary, DocumentRecord, KpiMetrics, MonthlyHistoricalData } from '../types';
import { formatNumber, formatPercent } from '../utils/formatters';

interface IndicatorsPageProps {
  records: DocumentRecord[];
  kpis: KpiMetrics;
  docenteSummaries: DocenteSummary[];
  historicalData: MonthlyHistoricalData[];
  onFilterDocente: (docente: string) => void;
  onFilterStatus: (status: string) => void;
}

type SortField = 'nome' | 'taxa' | 'status';
type SortOrder = 'asc' | 'desc';

export const IndicatorsPage: React.FC<IndicatorsPageProps> = ({
  records,
  kpis,
  docenteSummaries,
  historicalData,
  onFilterDocente,
  onFilterStatus
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortField, setSortField] = useState<SortField>('nome');
  const [sortOrder, setSortOrder] = useState<SortOrder>('asc');

  // Cálculos de Evolução MoM
  const lastPeriod = historicalData[historicalData.length - 1];
  const varEntregas = lastPeriod?.variacaoEntregasMoM ?? 0;
  const varPrazo = lastPeriod?.variacaoPrazoMoM ?? 0;

  const docentesSemPendencia = docenteSummaries.filter(d => d.pendentes === 0);
  const totalDocentes = docenteSummaries.length;
  const taxaDocentesSemPendencia = totalDocentes > 0 ? (docentesSemPendencia.length / totalDocentes) * 100 : 0;

  const totalEdocsEmitidos = records.filter(r => r.edocs && r.edocs.trim() !== '').length;

  // Gráfico de Rosca de Percentual de Entregas
  const donutData = {
    labels: ['No Prazo', 'Fora do Prazo', 'Pendente'],
    datasets: [
      {
        data: [kpis.totalEntreguesNoPrazo, kpis.totalForaDoPrazo, kpis.totalPendentes],
        backgroundColor: ['#10b981', '#f59e0b', '#f43f5e'],
        hoverBackgroundColor: ['#059669', '#d97706', '#e11d48'],
        borderWidth: 2,
        borderColor: '#ffffff',
        hoverOffset: 6
      }
    ]
  };

  const donutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '76%',
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#090a0f',
        titleColor: '#ffffff',
        bodyColor: '#e2e8f0',
        borderColor: 'rgba(255, 255, 255, 0.12)',
        borderWidth: 1,
        titleFont: { size: 12, weight: 'bold' as const, family: 'Geist, sans-serif' },
        bodyFont: { size: 11, family: 'Geist Mono, monospace' },
        padding: 12,
        cornerRadius: 10,
        callbacks: {
          label: (context: any) => {
            const val = context.raw || 0;
            const total = kpis.totalRegistros || 1;
            const pct = ((val / total) * 100).toFixed(1);
            return `  ${context.label}: ${val} docs (${pct}%)`;
          }
        }
      }
    },
    onClick: (_event: any, elements: any[]) => {
      if (elements && elements.length > 0) {
        const index = elements[0].index;
        if (index === 0) onFilterStatus('NO_PRAZO');
        else if (index === 1) onFilterStatus('FORA_DO_PRAZO');
        else if (index === 2) onFilterStatus('PENDENTE');
      }
    }
  };

  // Filtragem e Ordenação da Tabela de Servidores
  const filteredDocentes = useMemo(() => {
    let list = docenteSummaries.filter(d =>
      d.docente.toLowerCase().includes(searchTerm.toLowerCase())
    );

    list.sort((a, b) => {
      if (sortField === 'nome') {
        const res = a.docente.localeCompare(b.docente, 'pt-BR');
        return sortOrder === 'asc' ? res : -res;
      }
      if (sortField === 'taxa') {
        const res = a.taxaEntregas - b.taxaEntregas;
        return sortOrder === 'asc' ? res : -res;
      }
      if (sortField === 'status') {
        const rank = { EXCELENTE: 4, BOM: 3, ATENCAO: 2, CRITICO: 1 };
        const res = (rank[a.statusGeral] || 0) - (rank[b.statusGeral] || 0);
        return sortOrder === 'asc' ? res : -res;
      }
      return 0;
    });

    return list;
  }, [docenteSummaries, searchTerm, sortField, sortOrder]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(prev => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
  };

  // Helper para gerar iniciais
  const getInitials = (name: string) => {
    const parts = name.trim().split(' ');
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  };

  return (
    <div className="space-y-6">
      {/* 4 Cards de Indicadores de Evolução */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Evolução de Entregas */}
        <div className="bg-white dark:bg-[#111319] p-5 rounded-2xl border border-slate-200/80 dark:border-white/[0.08] shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest font-mono">
              Evolução de Entregas
            </span>
            <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${
              varEntregas >= 0 
                ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400' 
                : 'bg-rose-500/10 text-rose-600 dark:text-rose-400'
            }`}>
              {varEntregas >= 0 ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownRight className="w-4 h-4" />}
            </div>
          </div>
          <div className="my-3">
            <div className="flex items-baseline gap-2">
              <span className={`text-3xl font-extrabold font-mono tracking-tight ${
                varEntregas >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
              }`}>
                {varEntregas >= 0 ? `+${varEntregas.toFixed(1)}%` : `${varEntregas.toFixed(1)}%`}
              </span>
              <span className="text-xs font-semibold text-slate-400">vs anterior</span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {lastPeriod ? `Período: ${lastPeriod.periodoLabel}` : 'Período: --'}
            </p>
          </div>
          <div className="pt-2 border-t border-slate-100 dark:border-white/[0.06] text-[10px] font-mono text-slate-400">
            MoM Comparativo
          </div>
        </div>

        {/* Card 2: Evolução da Pontualidade */}
        <div className="bg-white dark:bg-[#111319] p-5 rounded-2xl border border-slate-200/80 dark:border-white/[0.08] shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest font-mono">
              Evolução da Pontualidade
            </span>
            <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${
              varPrazo >= 0 
                ? 'bg-blue-500/10 text-blue-600 dark:text-blue-400' 
                : 'bg-amber-500/10 text-amber-600 dark:text-amber-400'
            }`}>
              {varPrazo >= 0 ? <TrendingUp className="w-4 h-4" /> : <Clock className="w-4 h-4" />}
            </div>
          </div>
          <div className="my-3">
            <div className="flex items-baseline gap-2">
              <span className={`text-3xl font-extrabold font-mono tracking-tight ${
                varPrazo >= 0 ? 'text-blue-600 dark:text-blue-400' : 'text-amber-600 dark:text-amber-400'
              }`}>
                {varPrazo >= 0 ? `+${varPrazo.toFixed(1)}%` : `${varPrazo.toFixed(1)}%`}
              </span>
              <span className="text-xs font-semibold text-slate-400">no prazo</span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Taxa atual: {formatPercent(kpis.percentualNoPrazo)}
            </p>
          </div>
          <div className="pt-2 border-t border-slate-100 dark:border-white/[0.06] text-[10px] font-mono text-slate-400">
            Índice Temporal
          </div>
        </div>

        {/* Card 3: Servidores Sem Pendências */}
        <div className="bg-white dark:bg-[#111319] p-5 rounded-2xl border border-slate-200/80 dark:border-white/[0.08] shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest font-mono">
              Servidores Sem Pendência
            </span>
            <div className="w-8 h-8 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <CheckCircle className="w-4 h-4" />
            </div>
          </div>
          <div className="my-3">
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-extrabold font-mono tracking-tight text-slate-950 dark:text-white">
                {docentesSemPendencia.length}
              </span>
              <span className="text-xs text-slate-400">de {totalDocentes} servidores</span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {formatPercent(taxaDocentesSemPendencia)} de conformidade total
            </p>
          </div>
          <div className="pt-2 border-t border-slate-100 dark:border-white/[0.06] text-[10px] font-mono text-emerald-600 dark:text-emerald-400 font-bold">
            Zero Atrasos
          </div>
        </div>

        {/* Card 4: E-Docs Protocolados */}
        <div className="bg-white dark:bg-[#111319] p-5 rounded-2xl border border-slate-200/80 dark:border-white/[0.08] shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest font-mono">
              E-Docs Protocolados
            </span>
            <div className="w-8 h-8 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
              <ShieldCheck className="w-4 h-4" />
            </div>
          </div>
          <div className="my-3">
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-extrabold font-mono tracking-tight text-indigo-600 dark:text-indigo-400">
                {formatNumber(totalEdocsEmitidos)}
              </span>
              <span className="text-xs text-slate-400">protocolos</span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Registrados no sistema estadual
            </p>
          </div>
          <div className="pt-2 border-t border-slate-100 dark:border-white/[0.06] text-[10px] font-mono text-indigo-500">
            Validação E-Docs
          </div>
        </div>
      </div>

      {/* Grid: Rosca de Entregas + Tabela de Servidores */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Rosca: Percentual de Entregas (4 colunas) */}
        <div className="lg:col-span-4 bg-white dark:bg-[#111319] p-5 sm:p-6 rounded-2xl border border-slate-200/80 dark:border-white/[0.08] shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-blue-500/10 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400">
                  <PieIcon className="w-4 h-4" />
                </div>
                <h2 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200">
                  Percentual de Entregas
                </h2>
              </div>
            </div>
            <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-1">
              Distribuição percentual consolidada dos documentos
            </p>
          </div>

          <div className="relative flex-1 flex items-center justify-center min-h-[220px] my-3 cursor-pointer">
            <Doughnut data={donutData} options={donutOptions} />
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-3xl font-extrabold font-mono text-slate-950 dark:text-white">
                {formatPercent(kpis.percentualNoPrazo)}
              </span>
              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 font-mono">
                No Prazo
              </span>
            </div>
          </div>

          {/* Legenda Estilo Card */}
          <div className="space-y-2 pt-3 border-t border-slate-100 dark:border-white/[0.06]">
            {/* No Prazo */}
            <div
              onClick={() => onFilterStatus('NO_PRAZO')}
              className="p-2.5 rounded-xl border border-slate-200/60 dark:border-white/[0.06] bg-slate-50/70 dark:bg-white/[0.02] flex items-center justify-between cursor-pointer hover:border-emerald-500/40 transition"
            >
              <div className="flex items-center gap-2.5">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shrink-0"></span>
                <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">No Prazo</span>
              </div>
              <div className="text-right">
                <span className="font-mono font-bold text-xs text-emerald-600 dark:text-emerald-400 block leading-tight">
                  {formatPercent(kpis.percentualNoPrazo)}
                </span>
                <span className="text-[10px] font-mono text-slate-400">
                  {formatNumber(kpis.totalEntreguesNoPrazo)} docs
                </span>
              </div>
            </div>

            {/* Fora do Prazo */}
            <div
              onClick={() => onFilterStatus('FORA_DO_PRAZO')}
              className="p-2.5 rounded-xl border border-slate-200/60 dark:border-white/[0.06] bg-slate-50/70 dark:bg-white/[0.02] flex items-center justify-between cursor-pointer hover:border-amber-500/40 transition"
            >
              <div className="flex items-center gap-2.5">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500 shrink-0"></span>
                <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">Fora do Prazo</span>
              </div>
              <div className="text-right">
                <span className="font-mono font-bold text-xs text-amber-600 dark:text-amber-400 block leading-tight">
                  {formatPercent(kpis.percentualForaDoPrazo)}
                </span>
                <span className="text-[10px] font-mono text-slate-400">
                  {formatNumber(kpis.totalForaDoPrazo)} docs
                </span>
              </div>
            </div>

            {/* Pendente */}
            <div
              onClick={() => onFilterStatus('PENDENTE')}
              className="p-2.5 rounded-xl border border-slate-200/60 dark:border-white/[0.06] bg-slate-50/70 dark:bg-white/[0.02] flex items-center justify-between cursor-pointer hover:border-rose-500/40 transition"
            >
              <div className="flex items-center gap-2.5">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500 shrink-0"></span>
                <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">Pendente</span>
              </div>
              <div className="text-right">
                <span className="font-mono font-bold text-xs text-rose-600 dark:text-rose-400 block leading-tight">
                  {formatPercent(kpis.percentualPendente)}
                </span>
                <span className="text-[10px] font-mono text-slate-400">
                  {formatNumber(kpis.totalPendentes)} docs
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Tabela Servidores Entregas Gerais (8 colunas) */}
        <div className="lg:col-span-8 bg-white dark:bg-[#111319] p-5 sm:p-6 rounded-2xl border border-slate-200/80 dark:border-white/[0.08] shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
              <div>
                <div className="flex items-center gap-2">
                  <div className="p-1.5 rounded-lg bg-blue-500/10 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400">
                    <Users className="w-4 h-4" />
                  </div>
                  <h2 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200">
                    Servidores — Desempenho Individual
                  </h2>
                </div>
                <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-0.5">
                  Taxa individual de entregas, distribuição no prazo e classificação
                </p>
              </div>

              {/* Input de Busca */}
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                  placeholder="Buscar servidor..."
                  className="pl-8 pr-3 py-1.5 text-xs bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.08] rounded-xl outline-none focus:ring-2 focus:ring-blue-500 text-slate-800 dark:text-slate-200 w-full sm:w-52 transition"
                />
              </div>
            </div>

            {/* Container da Tabela com Scroll Suave */}
            <div className="overflow-x-auto max-h-[460px] overflow-y-auto border border-slate-100 dark:border-white/[0.06] rounded-xl">
              <table className="w-full text-left text-xs">
                <thead className="sticky top-0 bg-slate-50/95 dark:bg-[#161922]/95 backdrop-blur text-slate-500 dark:text-slate-400 font-semibold uppercase text-[10px] tracking-wider z-10 font-mono">
                  <tr>
                    <th
                      className="p-3.5 cursor-pointer hover:text-slate-900 dark:hover:text-white"
                      onClick={() => handleSort('nome')}
                    >
                      <div className="flex items-center gap-1">
                        <span>Servidor</span>
                        {sortField === 'nome' && (sortOrder === 'asc' ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />)}
                      </div>
                    </th>
                    <th
                      className="p-3.5 cursor-pointer hover:text-slate-900 dark:hover:text-white w-60 sm:w-72"
                      onClick={() => handleSort('taxa')}
                    >
                      <div className="flex items-center gap-1">
                        <span>% Entregas & Distribuição</span>
                        {sortField === 'taxa' && (sortOrder === 'asc' ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />)}
                      </div>
                    </th>
                    <th
                      className="p-3.5 text-center cursor-pointer hover:text-slate-900 dark:hover:text-white w-28"
                      onClick={() => handleSort('status')}
                    >
                      <div className="flex items-center justify-center gap-1">
                        <span>Status</span>
                        {sortField === 'status' && (sortOrder === 'asc' ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />)}
                      </div>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-white/[0.06]">
                  {filteredDocentes.length === 0 ? (
                    <tr>
                      <td colSpan={3} className="text-center py-10 text-slate-400 text-xs">
                        Nenhum servidor encontrado para o critério selecionado.
                      </td>
                    </tr>
                  ) : (
                    filteredDocentes.map(d => {
                      const statusBadge = {
                        EXCELENTE: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
                        BOM: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20',
                        ATENCAO: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20',
                        CRITICO: 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20'
                      }[d.statusGeral];

                      return (
                        <tr
                          key={d.docente}
                          className="hover:bg-slate-50/80 dark:hover:bg-white/[0.03] transition-colors cursor-pointer"
                          onClick={() => onFilterDocente(d.docente)}
                        >
                          {/* Coluna 1: Avatar + Nome Servidor */}
                          <td className="p-3.5 font-semibold text-slate-800 dark:text-slate-200">
                            <div className="flex items-center gap-2.5">
                              <div className="w-7 h-7 rounded-lg bg-slate-100 dark:bg-white/[0.08] text-slate-600 dark:text-slate-300 font-mono text-[10px] font-bold flex items-center justify-center shrink-0">
                                {getInitials(d.docente)}
                              </div>
                              <div>
                                <span className="block">{d.docente}</span>
                                <span className="text-[10px] text-slate-400 font-normal font-mono">
                                  {d.entreguesTotal} de {d.totalRegistros} docs ({d.entreguesNoPrazo} no prazo)
                                </span>
                              </div>
                            </div>
                          </td>

                          {/* Coluna 2: Barra de Progresso Segmentada */}
                          <td className="p-3.5">
                            <div className="space-y-1">
                              <div className="flex justify-between text-[10px] font-mono">
                                <span className="font-bold text-slate-800 dark:text-slate-200">
                                  {formatPercent(d.taxaEntregas)}
                                </span>
                                <span className="text-slate-400">
                                  {d.pendentes > 0 ? `${d.pendentes} pendência(s)` : 'Sem pendência'}
                                </span>
                              </div>
                              <div className="w-full bg-slate-100 dark:bg-white/[0.06] rounded-full h-2 overflow-hidden flex">
                                <div
                                  className="bg-emerald-500 h-full transition-all duration-300"
                                  style={{ width: `${(d.entreguesNoPrazo / (d.totalRegistros || 1)) * 100}%` }}
                                  title={`No Prazo: ${d.entreguesNoPrazo}`}
                                />
                                <div
                                  className="bg-amber-500 h-full transition-all duration-300"
                                  style={{ width: `${((d.entreguesTotal - d.entreguesNoPrazo) / (d.totalRegistros || 1)) * 100}%` }}
                                  title={`Fora do Prazo: ${d.entreguesTotal - d.entreguesNoPrazo}`}
                                />
                                <div
                                  className="bg-rose-500 h-full transition-all duration-300"
                                  style={{ width: `${(d.pendentes / (d.totalRegistros || 1)) * 100}%` }}
                                  title={`Pendente: ${d.pendentes}`}
                                />
                              </div>
                            </div>
                          </td>

                          {/* Coluna 3: Status Badge */}
                          <td className="p-3.5 text-center">
                            <span className={`inline-flex px-2 py-0.5 rounded-md text-[9px] font-extrabold uppercase font-mono border ${statusBadge}`}>
                              {d.statusGeral}
                            </span>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Rodapé da Tabela */}
          <div className="flex items-center justify-between text-xs text-slate-400 dark:text-slate-500 pt-3 border-t border-slate-100 dark:border-white/[0.06]">
            <span>
              Exibindo <strong>{filteredDocentes.length}</strong> de <strong>{totalDocentes}</strong> servidores
            </span>
            <span className="font-mono text-[10px]">
              Classificação FAMES
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
