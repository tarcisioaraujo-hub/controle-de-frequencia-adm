import React, { useState } from 'react';
import { Bar, Line } from 'react-chartjs-2';
import {
  AlertTriangle,
  ArrowUpRight,
  Award,
  BarChart3,
  Calendar,
  Layers,
  LineChart as LineIcon,
  Sparkles,
  TrendingUp,
  Clock,
  Filter
} from 'lucide-react';
import '../components/ChartSetup';
import { MonthlyHistoricalData } from '../types';
import { formatPercent } from '../utils/formatters';

interface HistoricalPageProps {
  historicalData: MonthlyHistoricalData[];
  onFilterMes: (mes: string) => void;
  currentMesFilter: string;
}

export const HistoricalPage: React.FC<HistoricalPageProps> = ({
  historicalData,
  onFilterMes,
  currentMesFilter
}) => {
  const [lineChartMode, setLineChartMode] = useState<'taxa' | 'volume'>('taxa');

  // Cálculos dos 4 Cards Históricos
  const firstPeriod = historicalData[0];
  const lastPeriod = historicalData[historicalData.length - 1];

  const varGeralTaxa = firstPeriod && lastPeriod
    ? lastPeriod.taxaNoPrazo - firstPeriod.taxaNoPrazo
    : 0;

  // Melhor Desempenho (maior taxa no prazo)
  let melhorPeriodo = historicalData[0];
  let picoPendencias = historicalData[0];
  let totalEntregasSoma = 0;

  historicalData.forEach(h => {
    totalEntregasSoma += h.entreguesTotal;
    if (!melhorPeriodo || h.taxaNoPrazo > melhorPeriodo.taxaNoPrazo) {
      melhorPeriodo = h;
    }
    if (!picoPendencias || h.pendentes > picoPendencias.pendentes) {
      picoPendencias = h;
    }
  });

  const mediaMensalEntregas = historicalData.length > 0
    ? Math.round(totalEntregasSoma / historicalData.length)
    : 0;

  // Configuração de Linhas Premium com Gradientes de Área
  const lineLabels = historicalData.map(h => h.periodoLabel);
  
  const lineData = {
    labels: lineLabels,
    datasets: lineChartMode === 'taxa'
      ? [
          {
            label: '% No Prazo',
            data: historicalData.map(h => Number(h.taxaNoPrazo.toFixed(1))),
            borderColor: '#10b981',
            backgroundColor: (context: any) => {
              const ctx = context.chart?.ctx;
              const chartArea = context.chart?.chartArea;
              if (!ctx || !chartArea) return 'rgba(16, 185, 129, 0.12)';
              const gradient = ctx.createLinearGradient(0, chartArea.top, 0, chartArea.bottom);
              gradient.addColorStop(0, 'rgba(16, 185, 129, 0.28)');
              gradient.addColorStop(0.7, 'rgba(16, 185, 129, 0.06)');
              gradient.addColorStop(1, 'rgba(16, 185, 129, 0.00)');
              return gradient;
            },
            tension: 0.38,
            fill: true,
            borderWidth: 3,
            pointRadius: 4.5,
            pointHoverRadius: 7.5,
            pointBackgroundColor: '#ffffff',
            pointBorderColor: '#10b981',
            pointBorderWidth: 2.5,
            pointHoverBorderWidth: 3.5,
            pointHoverBackgroundColor: '#10b981'
          },
          {
            label: '% Entregas Geral',
            data: historicalData.map(h => Number(h.taxaEntregas.toFixed(1))),
            borderColor: '#6366f1',
            backgroundColor: (context: any) => {
              const ctx = context.chart?.ctx;
              const chartArea = context.chart?.chartArea;
              if (!ctx || !chartArea) return 'rgba(99, 102, 241, 0.08)';
              const gradient = ctx.createLinearGradient(0, chartArea.top, 0, chartArea.bottom);
              gradient.addColorStop(0, 'rgba(99, 102, 241, 0.18)');
              gradient.addColorStop(0.8, 'rgba(99, 102, 241, 0.02)');
              gradient.addColorStop(1, 'rgba(99, 102, 241, 0.00)');
              return gradient;
            },
            tension: 0.38,
            fill: true,
            borderWidth: 2.5,
            pointRadius: 4,
            pointHoverRadius: 7,
            pointBackgroundColor: '#ffffff',
            pointBorderColor: '#6366f1',
            pointBorderWidth: 2,
            pointHoverBorderWidth: 3,
            pointHoverBackgroundColor: '#6366f1'
          },
          {
            label: '% Pendência',
            data: historicalData.map(h => Number(h.taxaPendencia.toFixed(1))),
            borderColor: '#f43f5e',
            backgroundColor: 'transparent',
            borderDash: [5, 5],
            tension: 0.38,
            borderWidth: 2,
            pointRadius: 3.5,
            pointHoverRadius: 6,
            pointBackgroundColor: '#ffffff',
            pointBorderColor: '#f43f5e',
            pointBorderWidth: 2,
            pointHoverBorderWidth: 3,
            pointHoverBackgroundColor: '#f43f5e'
          }
        ]
      : [
          {
            label: 'Total de Documentos',
            data: historicalData.map(h => h.total),
            borderColor: '#6366f1',
            backgroundColor: (context: any) => {
              const ctx = context.chart?.ctx;
              const chartArea = context.chart?.chartArea;
              if (!ctx || !chartArea) return 'rgba(99, 102, 241, 0.12)';
              const gradient = ctx.createLinearGradient(0, chartArea.top, 0, chartArea.bottom);
              gradient.addColorStop(0, 'rgba(99, 102, 241, 0.25)');
              gradient.addColorStop(0.8, 'rgba(99, 102, 241, 0.04)');
              gradient.addColorStop(1, 'rgba(99, 102, 241, 0.00)');
              return gradient;
            },
            tension: 0.38,
            fill: true,
            borderWidth: 3,
            pointRadius: 4.5,
            pointHoverRadius: 7.5,
            pointBackgroundColor: '#ffffff',
            pointBorderColor: '#6366f1',
            pointBorderWidth: 2.5,
            pointHoverBorderWidth: 3.5,
            pointHoverBackgroundColor: '#6366f1'
          },
          {
            label: 'Entregues no Prazo',
            data: historicalData.map(h => h.entreguesNoPrazo),
            borderColor: '#10b981',
            backgroundColor: 'transparent',
            tension: 0.38,
            borderWidth: 2.5,
            pointRadius: 4,
            pointHoverRadius: 7,
            pointBackgroundColor: '#ffffff',
            pointBorderColor: '#10b981',
            pointBorderWidth: 2.5,
            pointHoverBorderWidth: 3,
            pointHoverBackgroundColor: '#10b981'
          },
          {
            label: 'Pendentes',
            data: historicalData.map(h => h.pendentes),
            borderColor: '#f43f5e',
            backgroundColor: 'transparent',
            tension: 0.38,
            borderWidth: 2,
            borderDash: [4, 4],
            pointRadius: 3.5,
            pointHoverRadius: 6,
            pointBackgroundColor: '#ffffff',
            pointBorderColor: '#f43f5e',
            pointBorderWidth: 2,
            pointHoverBorderWidth: 3,
            pointHoverBackgroundColor: '#f43f5e'
          }
        ]
  };

  const lineOptions = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      mode: 'index' as const,
      intersect: false
    },
    scales: {
      y: {
        beginAtZero: true,
        max: lineChartMode === 'taxa' ? 100 : undefined,
        ticks: {
          callback: (value: any) => (lineChartMode === 'taxa' ? `${value}%` : value),
          font: { size: 11, family: 'Geist Mono, JetBrains Mono, monospace' },
          color: '#94a3b8',
          padding: 8
        },
        grid: {
          color: 'rgba(148, 163, 184, 0.08)',
          tickBorderDash: [4, 4]
        },
        border: {
          display: false,
          dash: [4, 4]
        }
      },
      x: {
        grid: { display: false },
        ticks: {
          font: { size: 11, family: 'Geist Mono, JetBrains Mono, monospace' },
          color: '#94a3b8',
          padding: 6
        },
        border: { display: false }
      }
    },
    plugins: {
      legend: {
        position: 'top' as const,
        align: 'end' as const,
        labels: {
          boxWidth: 8,
          boxHeight: 8,
          usePointStyle: true,
          pointStyle: 'circle',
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
            return lineChartMode === 'taxa'
              ? `  ${context.dataset.label}: ${val}%`
              : `  ${context.dataset.label}: ${val} docs`;
          },
          afterBody: (items: any[]) => {
            const idx = items[0]?.dataIndex;
            if (idx !== undefined && historicalData[idx]) {
              const h = historicalData[idx];
              return `\nTotal: ${h.total} | Entregues: ${h.entreguesTotal} | Pendentes: ${h.pendentes}`;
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

  // Configuração do Gráfico de Colunas Comparativo
  const barData = {
    labels: lineLabels,
    datasets: [
      {
        label: 'No Prazo',
        data: historicalData.map(h => h.entreguesNoPrazo),
        backgroundColor: '#10b981',
        hoverBackgroundColor: '#059669',
        borderRadius: { topLeft: 6, topRight: 6, bottomLeft: 0, bottomRight: 0 },
        maxBarThickness: 24,
        categoryPercentage: 0.7,
        barPercentage: 0.85
      },
      {
        label: 'Fora do Prazo',
        data: historicalData.map(h => h.foraDoPrazo),
        backgroundColor: '#f59e0b',
        hoverBackgroundColor: '#d97706',
        borderRadius: { topLeft: 6, topRight: 6, bottomLeft: 0, bottomRight: 0 },
        maxBarThickness: 24,
        categoryPercentage: 0.7,
        barPercentage: 0.85
      },
      {
        label: 'Pendente',
        data: historicalData.map(h => h.pendentes),
        backgroundColor: '#f43f5e',
        hoverBackgroundColor: '#e11d48',
        borderRadius: { topLeft: 6, topRight: 6, bottomLeft: 0, bottomRight: 0 },
        maxBarThickness: 24,
        categoryPercentage: 0.7,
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
      y: {
        beginAtZero: true,
        grid: {
          color: 'rgba(148, 163, 184, 0.08)',
          tickBorderDash: [4, 4]
        },
        border: { display: false, dash: [4, 4] },
        ticks: {
          font: { size: 11, family: 'Geist Mono, JetBrains Mono, monospace' },
          color: '#94a3b8',
          padding: 8
        }
      },
      x: {
        grid: { display: false },
        border: { display: false },
        ticks: {
          font: { size: 11, family: 'Geist Mono, JetBrains Mono, monospace' },
          color: '#94a3b8',
          padding: 6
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
          usePointStyle: true,
          pointStyle: 'circle',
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

  return (
    <div className="space-y-6">
      {/* 4 Cards Históricos */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Variação Histórica Geral */}
        <div className="bg-white dark:bg-[#111319] p-5 rounded-2xl border border-slate-200/80 dark:border-white/[0.08] shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest font-mono">
              Variação Geral
            </span>
            <div
              className={`w-8 h-8 rounded-xl flex items-center justify-center ${
                varGeralTaxa >= 0
                  ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                  : 'bg-rose-500/10 text-rose-600 dark:text-rose-400'
              }`}
            >
              <ArrowUpRight className="w-4 h-4" />
            </div>
          </div>
          <div className="my-3">
            <div className="flex items-baseline gap-2">
              <span
                className={`text-3xl font-extrabold font-mono tracking-tight ${
                  varGeralTaxa >= 0
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-rose-600 dark:text-rose-400'
                }`}
              >
                {varGeralTaxa >= 0 ? `+${varGeralTaxa.toFixed(1)}%` : `${varGeralTaxa.toFixed(1)}%`}
              </span>
              <span className="text-xs font-semibold text-slate-400">pontualidade</span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Do 1º ao último período registrado
            </p>
          </div>
          <div className="pt-2 border-t border-slate-100 dark:border-white/[0.06] text-[10px] font-mono text-slate-400">
            Série Completa
          </div>
        </div>

        {/* Card 2: Melhor Desempenho */}
        <div className="bg-white dark:bg-[#111319] p-5 rounded-2xl border border-slate-200/80 dark:border-white/[0.08] shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-widest font-mono">
              Melhor Período
            </span>
            <div className="w-8 h-8 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <Award className="w-4 h-4" />
            </div>
          </div>
          <div className="my-3">
            <div className="text-2xl font-extrabold text-slate-950 dark:text-white font-mono tracking-tight">
              {melhorPeriodo ? melhorPeriodo.periodoLabel : '--'}
            </div>
            <p className="text-xs text-emerald-600 dark:text-emerald-400 mt-1 font-mono font-bold">
              {melhorPeriodo ? `${formatPercent(melhorPeriodo.taxaNoPrazo)} no prazo` : '--'}
            </p>
          </div>
          <div className="pt-2 border-t border-slate-100 dark:border-white/[0.06] text-[10px] font-mono text-emerald-600 dark:text-emerald-400 font-bold">
            Recorde de Entrega
          </div>
        </div>

        {/* Card 3: Pico de Pendências */}
        <div className="bg-white dark:bg-[#111319] p-5 rounded-2xl border border-slate-200/80 dark:border-white/[0.08] shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-rose-600 dark:text-rose-400 uppercase tracking-widest font-mono">
              Pico de Pendências
            </span>
            <div className="w-8 h-8 rounded-xl bg-rose-500/10 text-rose-600 dark:text-rose-400 flex items-center justify-center">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <div className="my-3">
            <div className="text-2xl font-extrabold text-slate-950 dark:text-white font-mono tracking-tight">
              {picoPendencias ? picoPendencias.periodoLabel : '--'}
            </div>
            <p className="text-xs text-rose-600 dark:text-rose-400 mt-1 font-mono font-bold">
              {picoPendencias ? `${picoPendencias.pendentes} docs (${formatPercent(picoPendencias.taxaPendencia)})` : '--'}
            </p>
          </div>
          <div className="pt-2 border-t border-slate-100 dark:border-white/[0.06] text-[10px] font-mono text-rose-600 dark:text-rose-400 font-bold">
            Ponto de Atenção
          </div>
        </div>

        {/* Card 4: Média Mensal de Entregas */}
        <div className="bg-white dark:bg-[#111319] p-5 rounded-2xl border border-slate-200/80 dark:border-white/[0.08] shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest font-mono">
              Média Mensal
            </span>
            <div className="w-8 h-8 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center">
              <Calendar className="w-4 h-4" />
            </div>
          </div>
          <div className="my-3">
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-slate-950 dark:text-white font-mono tracking-tight">
                {mediaMensalEntregas}
              </span>
              <span className="text-xs font-semibold text-slate-400">docs/mês</span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Documentos entregues por mês
            </p>
          </div>
          <div className="pt-2 border-t border-slate-100 dark:border-white/[0.06] text-[10px] font-mono text-slate-400">
            Ritmo Operacional
          </div>
        </div>
      </div>

      {/* Gráfico 1: Tendência Temporal Contínua (Linhas com Área Gradiente) */}
      <div className="bg-white dark:bg-[#111319] p-5 sm:p-6 rounded-2xl border border-slate-200/80 dark:border-white/[0.08] shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-blue-500/10 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400">
                <LineIcon className="w-4 h-4" />
              </div>
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200">
                Tendência Temporal de Desempenho
              </h2>
            </div>
            <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-0.5">
              Evolução temporal contínua com suavização de curva e interpolação de gradiente
            </p>
          </div>

          {/* Segmented Control para Alternar Taxa vs Volume */}
          <div className="flex items-center p-1 bg-slate-100 dark:bg-white/[0.06] rounded-xl self-start sm:self-auto border border-slate-200/50 dark:border-white/[0.06]">
            <button
              onClick={() => setLineChartMode('taxa')}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                lineChartMode === 'taxa'
                  ? 'bg-white dark:bg-slate-800 text-slate-950 dark:text-white shadow-xs'
                  : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              Taxas (%)
            </button>
            <button
              onClick={() => setLineChartMode('volume')}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                lineChartMode === 'volume'
                  ? 'bg-white dark:bg-slate-800 text-slate-950 dark:text-white shadow-xs'
                  : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              Volume Absoluto
            </button>
          </div>
        </div>

        <div className="relative min-h-[320px] cursor-pointer">
          <Line data={lineData} options={lineOptions} />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400 dark:text-slate-500 pt-3 border-t border-slate-100 dark:border-white/[0.06]">
          <span className="flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-blue-500" />
            <span>Clique em qualquer ponto do gráfico para filtrar o mês correspondente.</span>
          </span>
          {currentMesFilter !== 'ALL' && (
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold font-mono bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20">
              Filtro ativo: {currentMesFilter}
            </span>
          )}
        </div>
      </div>

      {/* Gráfico 2: Comparativo de Colunas por Mês */}
      <div className="bg-white dark:bg-[#111319] p-5 sm:p-6 rounded-2xl border border-slate-200/80 dark:border-white/[0.08] shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-blue-500/10 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400">
                <BarChart3 className="w-4 h-4" />
              </div>
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200">
                Comparativo de Entregas por Mês
              </h2>
            </div>
            <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-0.5">
              Visualização em colunas segmentadas por categoria de conformidade
            </p>
          </div>

          <div className="flex items-center gap-3 text-xs text-slate-400 font-mono">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
              <span>No Prazo</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span>
              <span>Fora Prazo</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500"></span>
              <span>Pendente</span>
            </span>
          </div>
        </div>

        <div className="relative min-h-[300px] cursor-pointer">
          <Bar data={barData} options={barOptions} />
        </div>

        <div className="flex items-center justify-between text-xs text-slate-400 dark:text-slate-500 pt-3 border-t border-slate-100 dark:border-white/[0.06]">
          <span>Clique em uma barra para detalhar as entregas daquele mês.</span>
          <span className="font-mono text-[10px]">
            {historicalData.length} períodos avaliados
          </span>
        </div>
      </div>
    </div>
  );
};

