import React, { useState } from 'react';
import { Doughnut } from 'react-chartjs-2';
import {
  DocenteSummary,
  KpiMetrics,
  MonthlyHistoricalData,
  ThemeMode,
  FilterState
} from '../types';
import {
  PieChart,
  Users,
  TrendingUp,
  TrendingDown,
  Award,
  Search,
  CheckCircle,
  ArrowUpDown
} from 'lucide-react';
import '../components/ChartSetup';

interface IndicatorsViewProps {
  docenteSummaries: DocenteSummary[];
  kpis: KpiMetrics;
  monthlyData: MonthlyHistoricalData[];
  theme: ThemeMode;
  filters?: FilterState;
  onSelectStatusFilter: (status: 'NO_PRAZO' | 'FORA_DO_PRAZO' | 'PENDENTE' | 'ALL') => void;
}

export const IndicatorsView: React.FC<IndicatorsViewProps> = ({
  docenteSummaries,
  kpis,
  monthlyData,
  theme,
  filters = { ano: 'ALL', mes: 'ALL', docente: 'ALL', status: 'ALL', busca: '' },
  onSelectStatusFilter
}) => {
  const isDark = theme === 'dark';
  const textColor = isDark ? '#94a3b8' : '#475569';
  const [docenteSearch, setDocenteSearch] = useState('');
  const [sortBy, setSortBy] = useState<'nome' | 'taxa' | 'status'>('nome');
  const [sortAsc, setSortAsc] = useState(true);

  // Gráfico de Rosca: Prazo, Entregue (Fora do Prazo), Pendente
  const donutData = {
    labels: ['No Prazo', 'Fora do Prazo', 'Pendente'],
    datasets: [
      {
        data: [
          kpis.totalEntreguesNoPrazo,
          kpis.totalForaDoPrazo,
          kpis.totalPendentes
        ],
        backgroundColor: [
          filters.status === 'ALL' || filters.status === 'NO_PRAZO' ? '#10b981' : '#10b98135',
          filters.status === 'ALL' || filters.status === 'FORA_DO_PRAZO' ? '#f59e0b' : '#f59e0b35',
          filters.status === 'ALL' || filters.status === 'PENDENTE' ? '#ef4444' : '#ef444435'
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
        display: false
      },
      tooltip: {
        backgroundColor: isDark ? '#0f172a' : '#ffffff',
        titleColor: isDark ? '#f8fafc' : '#0f172a',
        bodyColor: isDark ? '#cbd5e1' : '#334155',
        borderColor: isDark ? '#334155' : '#e2e8f0',
        borderWidth: 1,
        padding: 10,
        boxPadding: 4,
        usePointStyle: true,
        callbacks: {
          label: (context: any) => {
            const val = context.raw || 0;
            const total = kpis.totalRegistros || 1;
            const pct = ((val / total) * 100).toFixed(1);
            return ` ${context.label}: ${val} docs (${pct}%) • Clique para filtrar`;
          }
        }
      }
    }
  };

  // Cálculo da variação MoM recente para cards executivos
  const ultimoMes = monthlyData.length > 0 ? monthlyData[monthlyData.length - 1] : null;
  const penultimoMes = monthlyData.length > 1 ? monthlyData[monthlyData.length - 2] : null;
  
  const varEntregas = ultimoMes && penultimoMes
    ? ultimoMes.taxaEntregas - penultimoMes.taxaEntregas
    : 0;
    
  const varPrazo = ultimoMes && penultimoMes
    ? ultimoMes.taxaNoPrazo - penultimoMes.taxaNoPrazo
    : 0;

  // Filtragem e ordenação da tabela de servidores
  const filteredDocentes = docenteSummaries.filter((d) =>
    d.docente.toLowerCase().includes(docenteSearch.toLowerCase())
  );

  filteredDocentes.sort((a, b) => {
    let result = 0;
    if (sortBy === 'nome') {
      result = a.docente.localeCompare(b.docente, 'pt-BR');
    } else if (sortBy === 'taxa') {
      result = a.taxaEntregas - b.taxaEntregas;
    } else if (sortBy === 'status') {
      result = a.statusGeral.localeCompare(b.statusGeral);
    }
    return sortAsc ? result : -result;
  });

  const toggleSort = (type: 'nome' | 'taxa' | 'status') => {
    if (sortBy === type) {
      setSortAsc(!sortAsc);
    } else {
      setSortBy(type);
      setSortAsc(type === 'nome');
    }
  };

  return (
    <div className="space-y-6">
      
      {/* 1. CARDS COM ANÁLISE EXECUTIVA: CRESCIMENTO / DECRÉSCIMO */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* CARD 1: VARIAÇÃO DE ENTREGAS */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Evolução de Entregas
            </span>
            <div className={`p-2 rounded-xl ${varEntregas >= 0 ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400' : 'bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400'}`}>
              {varEntregas >= 0 ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
            </div>
          </div>

          <div className="mt-3">
            <div className="flex items-baseline gap-2">
              <span className={`text-2xl font-extrabold font-mono ${varEntregas >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                {varEntregas >= 0 ? `+${varEntregas.toFixed(1)}%` : `${varEntregas.toFixed(1)}%`}
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400">vs período anterior</span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {ultimoMes ? `Período base: ${ultimoMes.mes}/${ultimoMes.ano}` : 'Sem histórico prévio'}
            </p>
          </div>
        </div>

        {/* CARD 2: PONTUALIDADE COMPARATIVA */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Evolução da Pontualidade
            </span>
            <div className={`p-2 rounded-xl ${varPrazo >= 0 ? 'bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400' : 'bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400'}`}>
              {varPrazo >= 0 ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
            </div>
          </div>

          <div className="mt-3">
            <div className="flex items-baseline gap-2">
              <span className={`text-2xl font-extrabold font-mono ${varPrazo >= 0 ? 'text-blue-600 dark:text-blue-400' : 'text-amber-600 dark:text-amber-400'}`}>
                {varPrazo >= 0 ? `+${varPrazo.toFixed(1)}%` : `${varPrazo.toFixed(1)}%`}
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400">no prazo MoM</span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Taxa atual: <strong className="text-slate-800 dark:text-slate-200">{kpis.percentualNoPrazo.toFixed(1)}%</strong>
            </p>
          </div>
        </div>

        {/* CARD 3: SERVIDORES 100% REGULARES */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Servidores Sem Pendências
            </span>
            <div className="p-2 rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
              <CheckCircle className="w-4 h-4" />
            </div>
          </div>

          <div className="mt-3">
            <div className="text-2xl font-extrabold font-mono text-slate-900 dark:text-white">
              {docenteSummaries.filter((d) => d.pendentes === 0).length} de {docenteSummaries.length}
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {docenteSummaries.length > 0
                ? `${((docenteSummaries.filter((d) => d.pendentes === 0).length / docenteSummaries.length) * 100).toFixed(1)}% de regularidade`
                : '0%'}
            </p>
          </div>
        </div>

        {/* CARD 4: ÍNDICE DE COBERTURA E-DOCS */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              E-Docs Protocolados
            </span>
            <div className="p-2 rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
              <Award className="w-4 h-4" />
            </div>
          </div>

          <div className="mt-3">
            <div className="text-2xl font-extrabold font-mono text-indigo-600 dark:text-indigo-400">
              {kpis.totalEntregues}
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Protocolos emitidos e validados
            </p>
          </div>
        </div>

      </div>

      {/* 2. GRÁFICO DE ROSCA + TABELA DE SERVIDORES - ENTREGAS GERAIS */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* GRÁFICO DE ROSCA: PRAZO, ENTREGUE E PENDENTE */}
        <div className="bg-white dark:bg-slate-900 p-5 sm:p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-1">
              <h2 className="text-sm font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
                <PieChart className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                Percentual de Entregas
              </h2>
              {filters.status !== 'ALL' && (
                <button
                  onClick={() => onSelectStatusFilter('ALL')}
                  className="text-[10px] font-bold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer bg-blue-50 dark:bg-blue-950/60 px-2 py-0.5 rounded-md"
                >
                  Limpar filtro
                </button>
              )}
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Distribuição percentual do status de entregas • Clique para filtrar
            </p>
          </div>

          <div className="relative flex-1 flex items-center justify-center min-h-[250px] my-2 cursor-pointer">
            <Doughnut data={donutData} options={donutOptions} />
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none pb-2">
              <span className="text-3xl font-extrabold font-mono text-slate-900 dark:text-white">
                {kpis.percentualNoPrazo.toFixed(0)}%
              </span>
              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                No Prazo
              </span>
            </div>
          </div>

          {/* LEGENDA APERFEIÇOADA: CARDS INTERATIVOS E DETALHADOS */}
          <div className="space-y-2 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs">
            {/* 1. No Prazo */}
            <button
              onClick={() => onSelectStatusFilter('NO_PRAZO')}
              className={`w-full flex items-center justify-between p-2.5 rounded-xl border transition-all cursor-pointer ${
                filters.status === 'NO_PRAZO'
                  ? 'bg-emerald-50/90 dark:bg-emerald-950/70 border-emerald-500 ring-2 ring-emerald-500/20 shadow-xs'
                  : 'bg-slate-50/70 dark:bg-slate-800/40 border-slate-200/70 dark:border-slate-800 hover:bg-slate-100/80 dark:hover:bg-slate-800/70'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <span className="w-3 h-3 rounded-full bg-emerald-500 shadow-xs shadow-emerald-500/50 shrink-0"></span>
                <div className="text-left">
                  <span className="font-semibold text-slate-800 dark:text-slate-200 block leading-tight">
                    No Prazo
                  </span>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">
                    Entregues no período correto
                  </span>
                </div>
              </div>
              <div className="text-right shrink-0">
                <span className="font-mono font-extrabold text-sm text-emerald-600 dark:text-emerald-400 block leading-tight">
                  {kpis.percentualNoPrazo.toFixed(1)}%
                </span>
                <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                  {kpis.totalEntreguesNoPrazo} docs
                </span>
              </div>
            </button>

            {/* 2. Fora do Prazo */}
            <button
              onClick={() => onSelectStatusFilter('FORA_DO_PRAZO')}
              className={`w-full flex items-center justify-between p-2.5 rounded-xl border transition-all cursor-pointer ${
                filters.status === 'FORA_DO_PRAZO'
                  ? 'bg-amber-50/90 dark:bg-amber-950/70 border-amber-500 ring-2 ring-amber-500/20 shadow-xs'
                  : 'bg-slate-50/70 dark:bg-slate-800/40 border-slate-200/70 dark:border-slate-800 hover:bg-slate-100/80 dark:hover:bg-slate-800/70'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <span className="w-3 h-3 rounded-full bg-amber-500 shadow-xs shadow-amber-500/50 shrink-0"></span>
                <div className="text-left">
                  <span className="font-semibold text-slate-800 dark:text-slate-200 block leading-tight">
                    Fora do Prazo
                  </span>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">
                    Entregues com atraso
                  </span>
                </div>
              </div>
              <div className="text-right shrink-0">
                <span className="font-mono font-extrabold text-sm text-amber-600 dark:text-amber-400 block leading-tight">
                  {kpis.percentualForaDoPrazo.toFixed(1)}%
                </span>
                <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                  {kpis.totalForaDoPrazo} docs
                </span>
              </div>
            </button>

            {/* 3. Pendente */}
            <button
              onClick={() => onSelectStatusFilter('PENDENTE')}
              className={`w-full flex items-center justify-between p-2.5 rounded-xl border transition-all cursor-pointer ${
                filters.status === 'PENDENTE'
                  ? 'bg-rose-50/90 dark:bg-rose-950/70 border-rose-500 ring-2 ring-rose-500/20 shadow-xs'
                  : 'bg-slate-50/70 dark:bg-slate-800/40 border-slate-200/70 dark:border-slate-800 hover:bg-slate-100/80 dark:hover:bg-slate-800/70'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <span className="w-3 h-3 rounded-full bg-rose-500 shadow-xs shadow-rose-500/50 shrink-0"></span>
                <div className="text-left">
                  <span className="font-semibold text-slate-800 dark:text-slate-200 block leading-tight">
                    Pendente
                  </span>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">
                    Documentos não enviados
                  </span>
                </div>
              </div>
              <div className="text-right shrink-0">
                <span className="font-mono font-extrabold text-sm text-rose-600 dark:text-rose-400 block leading-tight">
                  {kpis.percentualPendente.toFixed(1)}%
                </span>
                <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                  {kpis.totalPendentes} docs
                </span>
              </div>
            </button>
          </div>
        </div>

        {/* TABELA: SERVIDORES - ENTREGAS GERAIS (APENAS NOME, BARRA DE PROGRESSO E STATUS) */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 p-5 sm:p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
              <div>
                <h2 className="text-sm font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
                  <Users className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                  Servidores - Entregas Gerais
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Acompanhamento nominal individual com barra visual de progresso e status
                </p>
              </div>

              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  placeholder="Pesquisar servidor..."
                  value={docenteSearch}
                  onChange={(e) => setDocenteSearch(e.target.value)}
                  className="pl-8 pr-3 py-1.5 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 text-slate-800 dark:text-slate-200 w-full sm:w-56"
                />
              </div>
            </div>

            {/* TABELA DE SERVIDORES - ENTREGAS GERAIS: NOME, PROGRESSO E STATUS */}
            <div className="overflow-x-auto max-h-[500px] overflow-y-auto border border-slate-100 dark:border-slate-800 rounded-xl">
              <table className="w-full text-left text-xs">
                <thead className="sticky top-0 bg-slate-100/95 dark:bg-slate-800/95 backdrop-blur text-slate-600 dark:text-slate-300 font-semibold uppercase text-[10px] tracking-wider z-10">
                  <tr>
                    <th
                      className="p-3.5 cursor-pointer hover:text-blue-600 select-none"
                      onClick={() => toggleSort('nome')}
                    >
                      <div className="flex items-center gap-1">
                        <span>Servidor</span>
                        <ArrowUpDown className="w-3 h-3 text-slate-400" />
                      </div>
                    </th>
                    <th
                      className="p-3.5 cursor-pointer hover:text-blue-600 select-none w-64 sm:w-80"
                      onClick={() => toggleSort('taxa')}
                    >
                      <div className="flex items-center gap-1">
                        <span>% Entregas Gerais</span>
                        <ArrowUpDown className="w-3 h-3 text-slate-400" />
                      </div>
                    </th>
                    <th
                      className="p-3.5 text-center cursor-pointer hover:text-blue-600 select-none w-28"
                      onClick={() => toggleSort('status')}
                    >
                      <div className="flex items-center justify-center gap-1">
                        <span>Status</span>
                        <ArrowUpDown className="w-3 h-3 text-slate-400" />
                      </div>
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {filteredDocentes.length === 0 ? (
                    <tr>
                      <td colSpan={3} className="p-6 text-center text-slate-500">
                        Nenhum servidor encontrado com os filtros atuais.
                      </td>
                    </tr>
                  ) : (
                    filteredDocentes.map((d) => (
                      <tr
                        key={d.docente}
                        className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                      >
                        {/* 1. Nome do Servidor */}
                        <td className="p-3.5 font-semibold text-slate-800 dark:text-slate-200">
                          <div className="truncate max-w-[220px] sm:max-w-xs" title={d.docente}>
                            {d.docente}
                          </div>
                        </td>

                        {/* 2. Barra de Progresso com Percentual e Entregas */}
                        <td className="p-3.5">
                          <div className="space-y-1.5">
                            <div className="flex items-center justify-between text-[11px]">
                              <span className="text-slate-500 dark:text-slate-400">
                                {d.entreguesTotal} de {d.totalRegistros} entregas realizadas
                              </span>
                              <span className="font-mono font-bold text-slate-800 dark:text-slate-100 text-xs">
                                {d.taxaEntregas.toFixed(0)}%
                              </span>
                            </div>
                            
                            {/* Barra de Progresso */}
                            <div className="w-full h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                              <div
                                className={`h-full rounded-full transition-all duration-500 ${
                                  d.taxaEntregas === 100
                                    ? 'bg-emerald-500'
                                    : d.taxaEntregas >= 80
                                    ? 'bg-blue-600'
                                    : d.taxaEntregas >= 50
                                    ? 'bg-amber-500'
                                    : 'bg-rose-500'
                                }`}
                                style={{ width: `${d.taxaEntregas}%` }}
                              ></div>
                            </div>
                          </div>
                        </td>

                        {/* 3. Status Consolidado */}
                        <td className="p-3.5 text-center">
                          <span
                            className={`inline-flex items-center px-2.5 py-1 rounded-md text-[10px] font-bold ${
                              d.statusGeral === 'EXCELENTE'
                                ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                                : d.statusGeral === 'BOM'
                                ? 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300'
                                : d.statusGeral === 'ATENCAO'
                                ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                                : 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
                            }`}
                          >
                            {d.statusGeral}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 pt-3 border-t border-slate-100 dark:border-slate-800">
            <span>Listando <strong>{filteredDocentes.length}</strong> de <strong>{docenteSummaries.length}</strong> servidores</span>
            <span className="font-mono">Ordem Alfabética Padrão</span>
          </div>
        </div>

      </div>

    </div>
  );
};
