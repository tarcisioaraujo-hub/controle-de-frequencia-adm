import React, { useState } from 'react';
import { Line, Bar } from 'react-chartjs-2';
import { MonthlyHistoricalData, KpiMetrics, ThemeMode, FilterState } from '../types';
import {
  TrendingUp,
  TrendingDown,
  Calendar,
  Award,
  AlertTriangle,
  BarChart3,
  Activity,
  ArrowUpRight,
  ArrowDownRight,
  Layers
} from 'lucide-react';
import '../components/ChartSetup';

interface HistoricalViewProps {
  monthlyData: MonthlyHistoricalData[];
  kpis: KpiMetrics;
  theme: ThemeMode;
  filters?: FilterState;
  onSelectMonthFilter: (mes: string) => void;
}

export const HistoricalView: React.FC<HistoricalViewProps> = ({
  monthlyData,
  kpis,
  theme,
  filters = { ano: 'ALL', mes: 'ALL', docente: 'ALL', status: 'ALL', busca: '' },
  onSelectMonthFilter
}) => {
  const isDark = theme === 'dark';
  const textColor = isDark ? '#94a3b8' : '#475569';
  const gridColor = isDark ? 'rgba(51, 65, 85, 0.4)' : 'rgba(226, 232, 240, 0.7)';

  const [metricMode, setMetricMode] = useState<'volume' | 'taxa'>('volume');

  // Encontra melhor e pior mês
  const melhorMes = [...monthlyData].sort((a, b) => b.taxaNoPrazo - a.taxaNoPrazo)[0];
  const piorMes = [...monthlyData].sort((a, b) => b.pendentes - a.pendentes)[0];

  // Cálculo da variação acumulada
  const primeiroMes = monthlyData.length > 0 ? monthlyData[0] : null;
  const ultimoMes = monthlyData.length > 0 ? monthlyData[monthlyData.length - 1] : null;
  
  const variacaoGeral = primeiroMes && ultimoMes
    ? ultimoMes.taxaNoPrazo - primeiroMes.taxaNoPrazo
    : 0;

  // 1. Gráfico de Linhas Histórico Mensal e Anual - Layout refinado e fluido
  const lineData = {
    labels: monthlyData.map((d) => d.periodoLabel),
    datasets: metricMode === 'volume'
      ? [
          {
            label: 'No Prazo',
            data: monthlyData.map((d) => d.entreguesNoPrazo),
            borderColor: '#10b981',
            backgroundColor: isDark ? 'rgba(16, 185, 129, 0.16)' : 'rgba(16, 185, 129, 0.10)',
            fill: true,
            tension: 0.4,
            pointRadius: 5,
            pointHoverRadius: 7,
            pointBackgroundColor: '#10b981',
            pointBorderColor: isDark ? '#0f172a' : '#ffffff',
            pointBorderWidth: 2,
            borderWidth: 3
          },
          {
            label: 'Entregues Totais',
            data: monthlyData.map((d) => d.entreguesTotal),
            borderColor: '#3b82f6',
            backgroundColor: 'transparent',
            fill: false,
            tension: 0.4,
            pointRadius: 4,
            pointHoverRadius: 6,
            pointBackgroundColor: '#3b82f6',
            pointBorderColor: isDark ? '#0f172a' : '#ffffff',
            pointBorderWidth: 2,
            borderWidth: 2.5,
            borderDash: [6, 4]
          },
          {
            label: 'Pendentes',
            data: monthlyData.map((d) => d.pendentes),
            borderColor: '#ef4444',
            backgroundColor: isDark ? 'rgba(239, 68, 68, 0.1)' : 'rgba(239, 68, 68, 0.05)',
            fill: true,
            tension: 0.4,
            pointRadius: 4,
            pointHoverRadius: 6,
            pointBackgroundColor: '#ef4444',
            pointBorderColor: isDark ? '#0f172a' : '#ffffff',
            pointBorderWidth: 2,
            borderWidth: 2
          }
        ]
      : [
          {
            label: '% No Prazo',
            data: monthlyData.map((d) => Number(d.taxaNoPrazo.toFixed(1))),
            borderColor: '#10b981',
            backgroundColor: isDark ? 'rgba(16, 185, 129, 0.2)' : 'rgba(16, 185, 129, 0.12)',
            fill: true,
            tension: 0.4,
            pointRadius: 5,
            pointHoverRadius: 7,
            pointBackgroundColor: '#10b981',
            pointBorderColor: isDark ? '#0f172a' : '#ffffff',
            pointBorderWidth: 2,
            borderWidth: 3.5
          },
          {
            label: '% Entregas Gerais',
            data: monthlyData.map((d) => Number(d.taxaEntregas.toFixed(1))),
            borderColor: '#3b82f6',
            backgroundColor: 'transparent',
            tension: 0.4,
            pointRadius: 4,
            pointHoverRadius: 6,
            pointBackgroundColor: '#3b82f6',
            pointBorderColor: isDark ? '#0f172a' : '#ffffff',
            pointBorderWidth: 2,
            borderWidth: 2.5,
            borderDash: [5, 5]
          },
          {
            label: '% Pendência',
            data: monthlyData.map((d) => Number(d.taxaPendencia.toFixed(1))),
            borderColor: '#ef4444',
            backgroundColor: isDark ? 'rgba(239, 68, 68, 0.1)' : 'rgba(239, 68, 68, 0.05)',
            fill: true,
            tension: 0.4,
            pointRadius: 4,
            pointHoverRadius: 6,
            pointBackgroundColor: '#ef4444',
            pointBorderColor: isDark ? '#0f172a' : '#ffffff',
            pointBorderWidth: 2,
            borderWidth: 2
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
    onClick: (_event: any, elements: any[]) => {
      if (elements && elements.length > 0) {
        const index = elements[0].index;
        const selectedMonth = monthlyData[index];
        if (selectedMonth) {
          onSelectMonthFilter(selectedMonth.mes);
        }
      }
    },
    scales: {
      x: {
        grid: { color: gridColor, drawTicks: true },
        ticks: { color: textColor, font: { family: "'Plus Jakarta Sans', sans-serif", size: 11, weight: 500 } }
      },
      y: {
        grid: { color: gridColor },
        ticks: {
          color: textColor,
          font: { family: "'JetBrains Mono', monospace", size: 11 },
          callback: (value: any) => (metricMode === 'taxa' ? `${value}%` : value)
        },
        min: 0,
        max: metricMode === 'taxa' ? 100 : undefined
      }
    },
    plugins: {
      legend: {
        position: 'top' as const,
        align: 'end' as const,
        labels: {
          color: textColor,
          boxWidth: 14,
          boxHeight: 14,
          padding: 16,
          usePointStyle: true,
          font: { family: "'Plus Jakarta Sans', sans-serif", size: 11, weight: 600 }
        }
      },
      tooltip: {
        backgroundColor: isDark ? '#0f172a' : '#ffffff',
        titleColor: isDark ? '#f8fafc' : '#0f172a',
        bodyColor: isDark ? '#cbd5e1' : '#334155',
        borderColor: isDark ? '#334155' : '#e2e8f0',
        borderWidth: 1,
        padding: 12,
        boxPadding: 6,
        usePointStyle: true,
        callbacks: {
          label: (context: any) => {
            const label = context.dataset.label || '';
            const val = context.raw || 0;
            return ` ${label}: ${val}${metricMode === 'taxa' ? '%' : ' docs'}`;
          },
          afterBody: () => '\n💡 Clique no ponto para filtrar este mês'
        }
      }
    }
  };

  // 2. Gráfico de Comparação Anual / Mensal
  const barData = {
    labels: monthlyData.map((d) => d.periodoLabel),
    datasets: [
      {
        label: 'No Prazo',
        data: monthlyData.map((d) => d.entreguesNoPrazo),
        backgroundColor: '#10b981',
        borderRadius: 4
      },
      {
        label: 'Fora do Prazo',
        data: monthlyData.map((d) => d.foraDoPrazo),
        backgroundColor: '#f59e0b',
        borderRadius: 4
      },
      {
        label: 'Pendente',
        data: monthlyData.map((d) => d.pendentes),
        backgroundColor: '#ef4444',
        borderRadius: 4
      }
    ]
  };

  const barOptions = {
    responsive: true,
    maintainAspectRatio: false,
    onClick: (_event: any, elements: any[]) => {
      if (elements && elements.length > 0) {
        const index = elements[0].index;
        const selectedMonth = monthlyData[index];
        if (selectedMonth) {
          onSelectMonthFilter(selectedMonth.mes);
        }
      }
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { color: textColor, font: { family: "'Plus Jakarta Sans', sans-serif", size: 11 } }
      },
      y: {
        grid: { color: gridColor },
        ticks: { color: textColor, font: { family: "'JetBrains Mono', monospace", size: 11 } }
      }
    },
    plugins: {
      legend: {
        position: 'top' as const,
        align: 'end' as const,
        labels: { color: textColor, font: { family: "'Plus Jakarta Sans', sans-serif", size: 11 } }
      },
      tooltip: {
        callbacks: {
          afterLabel: () => 'Clique para filtrar este período'
        }
      }
    }
  };

  return (
    <div className="space-y-6">
      
      {/* 1. CARDS DE ANÁLISE EXECUTIVA HISTÓRICA */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* CARD 1: TENDÊNCIA HISTÓRICA GERAL */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Variação Histórica Geral
            </span>
            <div className={`p-2 rounded-xl ${variacaoGeral >= 0 ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400' : 'bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400'}`}>
              {variacaoGeral >= 0 ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownRight className="w-4 h-4" />}
            </div>
          </div>

          <div className="mt-3">
            <div className="flex items-baseline gap-2">
              <span className={`text-2xl font-extrabold font-mono ${variacaoGeral >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                {variacaoGeral >= 0 ? `+${variacaoGeral.toFixed(1)}%` : `${variacaoGeral.toFixed(1)}%`}
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400">em pontualidade</span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Do 1º ao último período registrado
            </p>
          </div>
        </div>

        {/* CARD 2: MELHOR MÊS HISTÓRICO */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">
              Melhor Desempenho
            </span>
            <div className="p-2 rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
              <Award className="w-4 h-4" />
            </div>
          </div>

          <div className="mt-3">
            <div className="text-2xl font-extrabold text-slate-900 dark:text-white font-mono">
              {melhorMes ? `${melhorMes.mes} ${melhorMes.ano}` : '-'}
            </div>
            <p className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold mt-1">
              {melhorMes ? `${melhorMes.taxaNoPrazo.toFixed(1)}% entregue no prazo` : '-'}
            </p>
          </div>
        </div>

        {/* CARD 3: MÊS COM MAIOR PENDÊNCIA */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-rose-600 dark:text-rose-400 uppercase tracking-wider">
              Pico de Pendências
            </span>
            <div className="p-2 rounded-xl bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>

          <div className="mt-3">
            <div className="text-2xl font-extrabold text-slate-900 dark:text-white font-mono">
              {piorMes ? `${piorMes.mes} ${piorMes.ano}` : '-'}
            </div>
            <p className="text-xs text-rose-600 dark:text-rose-400 font-semibold mt-1">
              {piorMes ? `${piorMes.pendentes} documentos pendentes` : '-'}
            </p>
          </div>
        </div>

        {/* CARD 4: MÉDIA DE ENTREGAS MENSAIS */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wider">
              Média Mensal
            </span>
            <div className="p-2 rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400">
              <Activity className="w-4 h-4" />
            </div>
          </div>

          <div className="mt-3">
            <div className="text-2xl font-extrabold text-blue-600 dark:text-blue-400 font-mono">
              {(kpis.totalEntregues / Math.max(1, monthlyData.length)).toFixed(0)} docs/mês
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {monthlyData.length} períodos computados
            </p>
          </div>
        </div>

      </div>

      {/* 2. GRÁFICO DE LINHAS: HISTÓRICO MENSAL E ANUAL COM LAYOUT APERFEIÇOADO */}
      <div className="bg-white dark:bg-slate-900 p-5 sm:p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              Gráfico Histórico
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Evolução temporal suave de entregas no prazo, entregas totais e pendências • Clique nos pontos para filtrar
            </p>
          </div>

          {/* Toggle de Modo: Volume Absoluto vs Percentual */}
          <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-1 rounded-xl border border-slate-200 dark:border-slate-700 self-start sm:self-auto">
            <button
              onClick={() => setMetricMode('volume')}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg transition cursor-pointer ${
                metricMode === 'volume'
                  ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-400 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              Volume de Documentos
            </button>
            <button
              onClick={() => setMetricMode('taxa')}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg transition cursor-pointer ${
                metricMode === 'taxa'
                  ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-400 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              Taxas Percentuais (%)
            </button>
          </div>
        </div>

        <div className="h-[380px] relative cursor-pointer">
          <Line data={lineData} options={lineOptions} />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-1 bg-emerald-500 rounded-full"></span>
              <strong>No Prazo</strong> (área preenchida)
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-1 bg-blue-500 rounded-full"></span>
              <strong>Total Entregue</strong> (linha pontilhada)
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-1 bg-rose-500 rounded-full"></span>
              <strong>Pendências</strong>
            </span>
          </div>

          {filters.mes !== 'ALL' && (
            <span className="font-semibold text-blue-600 dark:text-blue-400">
              Filtro ativo no mês: <strong>{filters.mes}</strong>
            </span>
          )}
        </div>
      </div>

      {/* 3. GRÁFICO DE BARRAS COMPARATIVO MENSAL */}
      <div className="bg-white dark:bg-slate-900 p-5 sm:p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-sm font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              Distribuição Mês / Ano
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Comparativo direto do quantitativo no prazo, fora do prazo e pendente
            </p>
          </div>
        </div>

        <div className="h-[280px] relative cursor-pointer">
          <Bar data={barData} options={barOptions} />
        </div>
      </div>

    </div>
  );
};
