import React from 'react';
import { Bar, Doughnut } from 'react-chartjs-2';
import {
  AlertTriangle,
  ArrowUpRight,
  Award,
  Clock,
  PieChart as PieIcon,
  TrendingUp,
  ChevronRight,
  CheckCircle2,
  Calendar,
  Layers
} from 'lucide-react';
import '../components/ChartSetup';
import { DocenteSummary, DocumentRecord, KpiMetrics, MonthlyHistoricalData } from '../types';
import { formatNumber, formatPercent } from '../utils/formatters';

interface DashboardPageProps {
  records: DocumentRecord[];
  kpis: KpiMetrics;
  historicalData: MonthlyHistoricalData[];
  docenteSummaries: DocenteSummary[];
  onNavigateTab: (tab: any) => void;
  onFilterStatus: (status: string) => void;
  onFilterMes: (mes: string) => void;
  currentStatusFilter: string;
  currentMesFilter: string;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({
  records,
  kpis,
  historicalData,
  docenteSummaries,
  onNavigateTab,
  onFilterStatus,
  onFilterMes,
  currentStatusFilter,
  currentMesFilter
}) => {
  // Configuração da Rosca de Distribuição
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

  // Configuração do Gráfico de Barras Empilhadas
  const barLabels = historicalData.map(h => h.periodoLabel);
  const barData = {
    labels: barLabels,
    datasets: [
      {
        label: 'No Prazo',
        data: historicalData.map(h => h.entreguesNoPrazo),
        backgroundColor: '#10b981',
        hoverBackgroundColor: '#059669',
        borderRadius: 4,
        maxBarThickness: 34,
        categoryPercentage: 0.65,
        barPercentage: 0.85
      },
      {
        label: 'Fora do Prazo',
        data: historicalData.map(h => h.foraDoPrazo),
        backgroundColor: '#f59e0b',
        hoverBackgroundColor: '#d97706',
        borderRadius: 4,
        maxBarThickness: 34,
        categoryPercentage: 0.65,
        barPercentage: 0.85
      },
      {
        label: 'Pendente',
        data: historicalData.map(h => h.pendentes),
        backgroundColor: '#f43f5e',
        hoverBackgroundColor: '#e11d48',
        borderRadius: 4,
        maxBarThickness: 34,
        categoryPercentage: 0.65,
        barPercentage: 0.85
      }
    ]
  };

  const barOptions = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      mode: 'index' as const,
      intersect: false
    },
    scales: {
      x: {
        stacked: true,
        grid: { display: false },
        border: { display: false },
        ticks: {
          font: { size: 11, family: 'Geist Mono, JetBrains Mono, monospace' },
          color: '#94a3b8',
          padding: 6
        }
      },
      y: {
        stacked: true,
        beginAtZero: true,
        border: { display: false, dash: [4, 4] },
        grid: {
          color: 'rgba(148, 163, 184, 0.08)',
          tickBorderDash: [4, 4]
        },
        ticks: {
          font: { size: 11, family: 'Geist Mono, JetBrains Mono, monospace' },
          color: '#94a3b8',
          padding: 8
        }
      }
    },
    plugins: {
      legend: {
        position: 'top' as const,
        align: 'end' as const,
        labels: {
          boxWidth: 8,
          boxHeight: 8,
          pointStyle: 'circle',
          usePointStyle: true,
          padding: 16,
          font: { size: 11, weight: 'bold' as const, family: 'Geist, sans-serif' },
          color: '#64748b'
        }
      },
      tooltip: {
        backgroundColor: '#090a0f',
        titleColor: '#ffffff',
        bodyColor: '#e2e8f0',
        borderColor: 'rgba(255, 255, 255, 0.12)',
        borderWidth: 1,
        padding: 12,
        cornerRadius: 10,
        usePointStyle: true,
        titleFont: { size: 12, weight: 'bold' as const, family: 'Geist, sans-serif' },
        bodyFont: { size: 11, family: 'Geist Mono, monospace' },
        callbacks: {
          label: (context: any) => {
            const val = context.raw || 0;
            return `  ${context.dataset.label}: ${val} docs`;
          },
          afterTitle: (items: any[]) => {
            const idx = items[0]?.dataIndex;
            if (idx !== undefined && historicalData[idx]) {
              return `Total no período: ${historicalData[idx].total} relatórios`;
            }
            return '';
          }
        }
      }
    },
    onClick: (_event: any, elements: any[]) => {
      if (elements && elements.length > 0) {
        const index = elements[0].index;
        const clickedPeriod = historicalData[index];
        if (clickedPeriod) {
          onFilterMes(clickedPeriod.mes);
        }
      }
    }
  };

  // Estatísticas e Métricas Executivas
  const totalDocentes = docenteSummaries.length;
  const docentesPerfeitos = docenteSummaries.filter(d => d.taxaNoPrazo === 100 && d.totalRegistros > 0);
  const docentesComPendencia = docenteSummaries.filter(d => d.pendentes > 0);
  const taxaConformidadeTotal = totalDocentes > 0 ? (docentesPerfeitos.length / totalDocentes) * 100 : 0;
  const mediaEntregasMes = historicalData.length > 0
    ? Math.round(kpis.totalEntregues / historicalData.length)
    : 0;

  return (
    <div className="space-y-6">
      {/* Bento Grid Principal: Rosca Interativa + Volume Temporal */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Rosca: Distribuição de Status (4 Colunas) */}
        <div className="lg:col-span-4 bg-white dark:bg-[#111319] p-5 sm:p-6 rounded-2xl border border-slate-200/80 dark:border-white/[0.08] shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-blue-500/10 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400">
                  <PieIcon className="w-4 h-4" />
                </div>
                <h2 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200">
                  Distribuição de Status
                </h2>
              </div>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold font-mono bg-slate-100 dark:bg-white/[0.06] text-slate-600 dark:text-slate-300">
                {kpis.totalRegistros} docs
              </span>
            </div>
            <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-1">
              Clique em uma fatia ou botão abaixo para filtrar
            </p>
          </div>

          {/* Canvas da Rosca com Centro Tipográfico */}
          <div className="relative flex-1 flex items-center justify-center min-h-[220px] my-3 cursor-pointer">
            <Doughnut data={donutData} options={donutOptions} />
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-3xl font-extrabold text-slate-950 dark:text-white font-mono tracking-tight">
                {formatPercent(kpis.percentualEntregue)}
              </span>
              <span className="text-[10px] uppercase font-bold tracking-widest text-slate-400 font-mono">
                Entregues
              </span>
            </div>
          </div>

          {/* Botões de Ação Rápida por Status */}
          <div className="grid grid-cols-3 gap-2 pt-3 border-t border-slate-100 dark:border-white/[0.06]">
            <button
              onClick={() => onFilterStatus('NO_PRAZO')}
              className={`p-2 rounded-xl text-center transition-all cursor-pointer ${
                currentStatusFilter === 'NO_PRAZO'
                  ? 'ring-2 ring-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-bold'
                  : 'bg-slate-50 hover:bg-emerald-500/10 dark:bg-white/[0.03] dark:hover:bg-emerald-500/10 text-slate-600 dark:text-slate-300'
              }`}
            >
              <span className="text-[10px] font-mono uppercase font-bold block text-emerald-600 dark:text-emerald-400">
                No Prazo
              </span>
              <span className="text-xs font-mono font-bold block mt-0.5">
                {kpis.totalEntreguesNoPrazo}
              </span>
            </button>

            <button
              onClick={() => onFilterStatus('FORA_DO_PRAZO')}
              className={`p-2 rounded-xl text-center transition-all cursor-pointer ${
                currentStatusFilter === 'FORA_DO_PRAZO'
                  ? 'ring-2 ring-amber-500 bg-amber-500/15 text-amber-700 dark:text-amber-300 font-bold'
                  : 'bg-slate-50 hover:bg-amber-500/10 dark:bg-white/[0.03] dark:hover:bg-amber-500/10 text-slate-600 dark:text-slate-300'
              }`}
            >
              <span className="text-[10px] font-mono uppercase font-bold block text-amber-600 dark:text-amber-400">
                Fora Prazo
              </span>
              <span className="text-xs font-mono font-bold block mt-0.5">
                {kpis.totalForaDoPrazo}
              </span>
            </button>

            <button
              onClick={() => onFilterStatus('PENDENTE')}
              className={`p-2 rounded-xl text-center transition-all cursor-pointer ${
                currentStatusFilter === 'PENDENTE'
                  ? 'ring-2 ring-rose-500 bg-rose-500/15 text-rose-700 dark:text-rose-300 font-bold'
                  : 'bg-slate-50 hover:bg-rose-500/10 dark:bg-white/[0.03] dark:hover:bg-rose-500/10 text-slate-600 dark:text-slate-300'
              }`}
            >
              <span className="text-[10px] font-mono uppercase font-bold block text-rose-600 dark:text-rose-400">
                Pendente
              </span>
              <span className="text-xs font-mono font-bold block mt-0.5">
                {kpis.totalPendentes}
              </span>
            </button>
          </div>
        </div>

        {/* Gráfico de Volume por Período (8 Colunas) */}
        <div className="lg:col-span-8 bg-white dark:bg-[#111319] p-5 sm:p-6 rounded-2xl border border-slate-200/80 dark:border-white/[0.08] shadow-xs flex flex-col justify-between">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-blue-500/10 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400">
                  <TrendingUp className="w-4 h-4" />
                </div>
                <h2 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200">
                  Volume de Entregas por Mês
                </h2>
                {currentMesFilter !== 'ALL' && (
                  <span className="px-2 py-0.5 text-[10px] font-bold font-mono bg-blue-500/10 text-blue-600 dark:text-blue-400 rounded-full border border-blue-500/20">
                    Filtro: {currentMesFilter}
                  </span>
                )}
              </div>
              <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-1">
                Evolução cumulativa de relatórios protocolados por mês de competência
              </p>
            </div>

            <button
              onClick={() => onNavigateTab('historico')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 transition-colors cursor-pointer self-start sm:self-auto"
            >
              <span>Ver série histórica</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Gráfico de Barras */}
          <div className="relative flex-1 min-h-[250px] my-3 cursor-pointer">
            <Bar data={barData} options={barOptions} />
          </div>

          {/* Rodapé Informativo */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100 dark:border-white/[0.06] text-xs text-slate-500 dark:text-slate-400">
            <div className="flex items-center gap-2">
              <Calendar className="w-3.5 h-3.5 text-slate-400" />
              <span>
                Períodos analisados: <strong className="text-slate-800 dark:text-slate-200 font-mono">{historicalData.length} meses</strong>
              </span>
            </div>

            <div className="flex items-center gap-2">
              <Layers className="w-3.5 h-3.5 text-slate-400" />
              <span>
                Média de entregas: <strong className="text-slate-800 dark:text-slate-200 font-mono">{mediaEntregasMes} docs/mês</strong>
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Grid de 3 Cards Executivos de Resumo Qualitativo */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Card 1: Excelência dos Servidores */}
        <div className="group bg-white dark:bg-[#111319] p-5 sm:p-6 rounded-2xl border border-slate-200/80 dark:border-white/[0.08] hover:border-emerald-500/40 dark:hover:border-emerald-500/40 shadow-xs hover:shadow-md transition-all duration-300 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold font-mono uppercase bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                <Award className="w-3.5 h-3.5" />
                100% Pontualidade
              </span>
              <span className="text-xs font-mono font-bold text-emerald-600 dark:text-emerald-400">
                {docentesPerfeitos.length} servidores
              </span>
            </div>

            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Conformidade Total
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
              Servidores com 100% das entregas realizadas rigorosamente dentro do prazo legal.
            </p>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 dark:border-white/[0.06] flex items-center justify-between text-xs">
            <span className="text-slate-400">Taxa sobre os servidores:</span>
            <span className="font-mono font-extrabold text-emerald-600 dark:text-emerald-400 text-sm">
              {formatPercent(taxaConformidadeTotal)}
            </span>
          </div>
        </div>

        {/* Card 2: Pendências Não Regularizadas */}
        <div className="group bg-white dark:bg-[#111319] p-5 sm:p-6 rounded-2xl border border-slate-200/80 dark:border-white/[0.08] hover:border-rose-500/40 dark:hover:border-rose-500/40 shadow-xs hover:shadow-md transition-all duration-300 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold font-mono uppercase bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20">
                <AlertTriangle className="w-3.5 h-3.5" />
                Atenção & Auditoria
              </span>
              <span className="text-xs font-mono font-bold text-rose-600 dark:text-rose-400">
                {kpis.totalPendentes} pendências
              </span>
            </div>

            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Pendências Não Regularizadas
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
              {docentesComPendencia.length} servidores possuem relatórios pendentes de validação no E-Docs.
            </p>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 dark:border-white/[0.06] flex items-center justify-between text-xs">
            <button
              onClick={() => {
                onFilterStatus('PENDENTE');
                onNavigateTab('registros');
              }}
              className="inline-flex items-center gap-1 font-semibold text-rose-600 dark:text-rose-400 hover:text-rose-700 transition-colors cursor-pointer"
            >
              <span>Ver protocolos pendentes</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
            <span className="font-mono text-slate-400 text-[11px]">
              {docentesComPendencia.length} serv.
            </span>
          </div>
        </div>

        {/* Card 3: Eficácia Temporal */}
        <div className="group bg-white dark:bg-[#111319] p-5 sm:p-6 rounded-2xl border border-slate-200/80 dark:border-white/[0.08] hover:border-blue-500/40 dark:hover:border-blue-500/40 shadow-xs hover:shadow-md transition-all duration-300 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold font-mono uppercase bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20">
                <Clock className="w-3.5 h-3.5" />
                Pontualidade Real
              </span>
              <span className="text-xs font-mono font-bold text-blue-600 dark:text-blue-400">
                {formatPercent(kpis.taxaPontualidadeSobreEntregues)}
              </span>
            </div>

            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Eficácia dos Documentos Entregues
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
              Proporção de relatórios enviados dentro do prazo sobre o total de relatórios entregues.
            </p>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 dark:border-white/[0.06] flex items-center justify-between text-xs">
            <span className="text-slate-400">Fora do prazo:</span>
            <span className="font-mono font-bold text-amber-600 dark:text-amber-400">
              {kpis.totalForaDoPrazo} documentos
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
