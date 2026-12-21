import React from 'react';
import { Doughnut, Bar } from 'react-chartjs-2';
import {
  DocumentRecord,
  KpiMetrics,
  MonthlyHistoricalData,
  DocenteSummary,
  ThemeMode,
  FilterState
} from '../types';
import {
  TrendingUp,
  PieChart,
  Award,
  AlertTriangle,
  Clock,
  ArrowUpRight,
  Filter
} from 'lucide-react';
import '../components/ChartSetup';

interface DashboardViewProps {
  records: DocumentRecord[];
  kpis: KpiMetrics;
  monthlyData: MonthlyHistoricalData[];
  docenteSummaries: DocenteSummary[];
  theme: ThemeMode;
  filters?: FilterState;
  onNavigateToTab: (tab: any) => void;
  onSelectStatusFilter: (status: 'NO_PRAZO' | 'FORA_DO_PRAZO' | 'PENDENTE' | 'ALL') => void;
  onSelectMonthFilter: (mes: string) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  records,
  kpis,
  monthlyData,
  docenteSummaries,
  theme,
  filters = { ano: 'ALL', mes: 'ALL', docente: 'ALL', status: 'ALL', busca: '' },
  onNavigateToTab,
  onSelectStatusFilter,
  onSelectMonthFilter
}) => {
  const isDark = theme === 'dark';
  const textColor = isDark ? '#94a3b8' : '#475569';
  const gridColor = isDark ? 'rgba(51, 65, 85, 0.4)' : 'rgba(226, 232, 240, 0.7)';

  // 1. Dados do Gráfico de Rosca
  const donutData = {
    labels: ['Entregue no Prazo', 'Entregue Fora do Prazo', 'Pendente'],
    datasets: [
      {
        data: [
          kpis.totalEntreguesNoPrazo,
          kpis.totalForaDoPrazo,
          kpis.totalPendentes
        ],
        backgroundColor: [
          filters.status === 'ALL' || filters.status === 'NO_PRAZO' ? '#10b981' : '#10b98140',
          filters.status === 'ALL' || filters.status === 'FORA_DO_PRAZO' ? '#f59e0b' : '#f59e0b40',
          filters.status === 'ALL' || filters.status === 'PENDENTE' ? '#ef4444' : '#ef444440'
        ],
        hoverBackgroundColor: ['#059669', '#d97706', '#dc2626'],
        borderWidth: 2,
        borderColor: isDark ? '#0f172a' : '#ffffff',
        borderRadius: 4
      }
    ]
  };

  const donutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '72%',
    onClick: (_event: any, elements: any[]) => {
      if (elements && elements.length > 0) {
        const index = elements[0].index;
        const statusMap: ('NO_PRAZO' | 'FORA_DO_PRAZO' | 'PENDENTE')[] = [
          'NO_PRAZO',
          'FORA_DO_PRAZO',
          'PENDENTE'
        ];
        const selected = statusMap[index];
        if (selected) {
          onSelectStatusFilter(selected);
        }
      }
    },
    plugins: {
      legend: {
        position: 'bottom' as const,
        labels: {
          color: textColor,
          boxWidth: 12,
          boxHeight: 12,
          padding: 16,
          font: {
            family: "'Plus Jakarta Sans', sans-serif",
            size: 11,
            weight: 600
          }
        }
      },
      tooltip: {
        callbacks: {
          label: function (context: any) {
            const val = context.raw || 0;
            const pct = kpis.totalRegistros > 0 ? ((val / kpis.totalRegistros) * 100).toFixed(1) : 0;
            return ` ${context.label}: ${val} (${pct}%) • Clique para filtrar`;
          }
        }
      }
    }
  };

  // 2. Gráfico de Evolução Recente (Barras Empilhadas)
  const barData = {
    labels: monthlyData.map((d) => d.periodoLabel),
    datasets: [
      {
        label: 'No Prazo',
        data: monthlyData.map((d) => d.entreguesNoPrazo),
        backgroundColor: '#10b981',
        borderRadius: 4,
        stack: 'Stack 0'
      },
      {
        label: 'Fora do Prazo',
        data: monthlyData.map((d) => d.foraDoPrazo),
        backgroundColor: '#f59e0b',
        borderRadius: 4,
        stack: 'Stack 0'
      },
      {
        label: 'Pendente',
        data: monthlyData.map((d) => d.pendentes),
        backgroundColor: '#ef4444',
        borderRadius: 4,
        stack: 'Stack 0'
      }
    ]
  };

  const barOptions = {
    responsive: true,
    maintainAspectRatio: false,
    onClick: (_event: any, elements: any[]) => {
      if (elements && elements.length > 0) {
        const index = elements[0].index;
        const selectedData = monthlyData[index];
        if (selectedData) {
          onSelectMonthFilter(selectedData.mes);
        }
      }
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { color: textColor, font: { family: "'Plus Jakarta Sans', sans-serif", size: 11 } }
      },
      y: {
        stacked: true,
        grid: { color: gridColor },
        ticks: { color: textColor, font: { family: "'JetBrains Mono', monospace", size: 11 } }
      }
    },
    plugins: {
      legend: {
        position: 'top' as const,
        align: 'end' as const,
        labels: {
          color: textColor,
          boxWidth: 10,
          boxHeight: 10,
          font: { family: "'Plus Jakarta Sans', sans-serif", size: 11 }
        }
      },
      tooltip: {
        callbacks: {
          afterLabel: () => 'Clique na coluna para filtrar o mês'
        }
      }
    }
  };

  // Destaques e rankings
  const docentesPerfeitos = docenteSummaries.filter((d) => d.taxaNoPrazo === 100 && d.pendentes === 0);
  const docentesComPendencia = docenteSummaries.filter((d) => d.pendentes > 0);

  return (
    <div className="space-y-6">
      
      {/* SEÇÃO PRINCIPAL DE GRÁFICOS */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        
        {/* GRÁFICO 1: DISTRIBUIÇÃO GERAL (ROSCA INTERATIVA) */}
        <div className="bg-white dark:bg-slate-900 p-5 sm:p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <div>
              <h2 className="text-sm font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
                <PieChart className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                Distribuição de Status
              </h2>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1 mt-0.5">
                <span>Clique em uma fatia para filtrar</span>
                {filters.status !== 'ALL' && (
                  <span className="text-blue-600 dark:text-blue-400 font-bold">• Filtro ativo</span>
                )}
              </p>
            </div>
            <span className="px-2 py-1 bg-slate-100 dark:bg-slate-800 text-[11px] font-mono font-bold rounded-lg text-slate-600 dark:text-slate-300">
              {kpis.totalRegistros} docs
            </span>
          </div>

          <div className="relative flex-1 flex items-center justify-center min-h-[240px] my-2 cursor-pointer">
            <Doughnut data={donutData} options={donutOptions} />
            
            {/* Núcleo Central da Rosca */}
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none pb-8">
              <span className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white font-mono">
                {kpis.percentualEntregue.toFixed(1)}%
              </span>
              <span className="text-[10px] uppercase tracking-wider font-bold text-slate-400">
                Entregues
              </span>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 pt-3 border-t border-slate-100 dark:border-slate-800 text-center">
            <button
              onClick={() => onSelectStatusFilter('NO_PRAZO')}
              className={`p-2 rounded-xl transition cursor-pointer text-center ${
                filters.status === 'NO_PRAZO'
                  ? 'bg-emerald-500 text-white ring-2 ring-emerald-500/40 shadow-xs'
                  : 'bg-emerald-50/70 hover:bg-emerald-100/70 dark:bg-emerald-950/30 dark:hover:bg-emerald-950/60'
              }`}
            >
              <span className={`text-[10px] font-bold block ${filters.status === 'NO_PRAZO' ? 'text-white' : 'text-emerald-700 dark:text-emerald-300'}`}>
                No Prazo
              </span>
              <span className={`text-xs font-mono font-extrabold ${filters.status === 'NO_PRAZO' ? 'text-white' : 'text-emerald-600 dark:text-emerald-400'}`}>
                {kpis.totalEntreguesNoPrazo} ({kpis.percentualNoPrazo.toFixed(0)}%)
              </span>
            </button>

            <button
              onClick={() => onSelectStatusFilter('FORA_DO_PRAZO')}
              className={`p-2 rounded-xl transition cursor-pointer text-center ${
                filters.status === 'FORA_DO_PRAZO'
                  ? 'bg-amber-500 text-white ring-2 ring-amber-500/40 shadow-xs'
                  : 'bg-amber-50/70 hover:bg-amber-100/70 dark:bg-amber-950/30 dark:hover:bg-amber-950/60'
              }`}
            >
              <span className={`text-[10px] font-bold block ${filters.status === 'FORA_DO_PRAZO' ? 'text-white' : 'text-amber-700 dark:text-amber-300'}`}>
                Fora Prazo
              </span>
              <span className={`text-xs font-mono font-extrabold ${filters.status === 'FORA_DO_PRAZO' ? 'text-white' : 'text-amber-600 dark:text-amber-400'}`}>
                {kpis.totalForaDoPrazo} ({kpis.percentualForaDoPrazo.toFixed(0)}%)
              </span>
            </button>

            <button
              onClick={() => onSelectStatusFilter('PENDENTE')}
              className={`p-2 rounded-xl transition cursor-pointer text-center ${
                filters.status === 'PENDENTE'
                  ? 'bg-rose-500 text-white ring-2 ring-rose-500/40 shadow-xs'
                  : 'bg-rose-50/70 hover:bg-rose-100/70 dark:bg-rose-950/30 dark:hover:bg-rose-950/60'
              }`}
            >
              <span className={`text-[10px] font-bold block ${filters.status === 'PENDENTE' ? 'text-white' : 'text-rose-700 dark:text-rose-300'}`}>
                Pendente
              </span>
              <span className={`text-xs font-mono font-extrabold ${filters.status === 'PENDENTE' ? 'text-white' : 'text-rose-600 dark:text-rose-400'}`}>
                {kpis.totalPendentes} ({kpis.percentualPendente.toFixed(0)}%)
              </span>
            </button>
          </div>
        </div>

        {/* GRÁFICO 2: EVOLUÇÃO TEMPORAL DAS ENTREGAS */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 p-5 sm:p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <div>
              <h2 className="text-sm font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                Volume de Entregas por Período
              </h2>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1 mt-0.5">
                <span>Clique em uma coluna de mês para filtrar</span>
                {filters.mes !== 'ALL' && (
                  <span className="text-blue-600 dark:text-blue-400 font-bold">• Mês: {filters.mes}</span>
                )}
              </p>
            </div>

            <button
              onClick={() => onNavigateToTab('historico')}
              className="text-xs text-blue-600 dark:text-blue-400 font-semibold hover:underline flex items-center gap-1 cursor-pointer"
            >
              <span>Ver histórico detalhado</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="relative flex-1 min-h-[260px] my-2 cursor-pointer">
            <Bar data={barData} options={barOptions} />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
            <span>Períodos analisados: <strong>{monthlyData.length} meses</strong></span>
            <span>Média de entregas por mês: <strong>{(kpis.totalEntregues / Math.max(1, monthlyData.length)).toFixed(0)} documentos</strong></span>
          </div>
        </div>

      </div>

      {/* CARDS DE DESTAQUE EXECUTIVO & ANÁLISE QUALITATIVA */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        
        {/* CARD 1: EXCELÊNCIA DOCENTE */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                <Award className="w-4 h-4" />
                100% Pontualidade
              </span>
              <span className="px-2 py-0.5 rounded-full text-xs font-mono font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                {docentesPerfeitos.length} docentes
              </span>
            </div>
            <h3 className="text-base font-bold text-slate-800 dark:text-slate-200">
              Conformidade Total
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
              Docentes com todas as entregas realizadas rigorosamente dentro do prazo regulamentar.
            </p>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
            <span className="text-slate-500">Taxa sobre o corpo docente:</span>
            <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
              {kpis.totalDocentesUnicos > 0 ? ((docentesPerfeitos.length / kpis.totalDocentesUnicos) * 100).toFixed(1) : 0}%
            </span>
          </div>
        </div>

        {/* CARD 2: PENDÊNCIAS EM ABERTO */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold text-rose-600 dark:text-rose-400 uppercase tracking-wider flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4" />
                Atenção & Cobrança
              </span>
              <span className="px-2 py-0.5 rounded-full text-xs font-mono font-bold bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300">
                {kpis.totalPendentes} pendências
              </span>
            </div>
            <h3 className="text-base font-bold text-slate-800 dark:text-slate-200">
              Pendências Não Regularizadas
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
              {docentesComPendencia.length} docente(s) possuem relatórios pendentes de envio pelo sistema E-Docs.
            </p>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
            <button
              onClick={() => onNavigateToTab('registros')}
              className="text-rose-600 dark:text-rose-400 font-semibold hover:underline flex items-center gap-1 cursor-pointer"
            >
              <span>Ver protocolos pendentes</span>
              <ArrowUpRight className="w-3 h-3" />
            </button>
            <span className="font-mono text-slate-500 text-[11px]">{docentesComPendencia.length} professores</span>
          </div>
        </div>

        {/* CARD 3: TAXA DE ADESÃO AO PRAZO */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wider flex items-center gap-1.5">
                <Clock className="w-4 h-4" />
                Eficácia Temporal
              </span>
              <span className="px-2 py-0.5 rounded-full text-xs font-mono font-bold bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300">
                {kpis.taxaPontualidadeSobreEntregues.toFixed(1)}%
              </span>
            </div>
            <h3 className="text-base font-bold text-slate-800 dark:text-slate-200">
              Pontualidade das Entregas
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
              Das {kpis.totalEntregues} entregas efetuadas, {kpis.totalEntreguesNoPrazo} ocorreram rigorosamente no prazo.
            </p>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
            <span className="text-slate-500">Fora do prazo:</span>
            <span className="font-mono font-bold text-amber-600 dark:text-amber-400">
              {kpis.totalForaDoPrazo} documentos
            </span>
          </div>
        </div>

      </div>

    </div>
  );
};
