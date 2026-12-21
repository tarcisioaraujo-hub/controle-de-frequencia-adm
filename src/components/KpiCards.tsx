import React from 'react';
import { 
  AlertCircle, 
  ArrowUpRight, 
  CheckCircle2, 
  Send, 
  Users, 
  TrendingUp,
  Clock,
  Sparkles
} from 'lucide-react';
import { KpiMetrics } from '../types';
import { formatNumber, formatPercent } from '../utils/formatters';

interface KpiCardsProps {
  kpis: KpiMetrics;
  onKpiClick?: (status: string) => void;
}

export const KpiCards: React.FC<KpiCardsProps> = ({ kpis, onKpiClick }) => {
  return (
    <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {/* Card 1: Total Servidores */}
      <div className="group relative bg-white dark:bg-[#111319] p-5 rounded-2xl border border-slate-200/80 dark:border-white/[0.08] hover:border-slate-300 dark:hover:border-white/[0.16] shadow-xs hover:shadow-md transition-all duration-300 flex flex-col justify-between overflow-hidden">
        {/* Topo do Card */}
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest font-mono">
            Total de Servidores
          </span>
          <div className="w-8 h-8 rounded-xl bg-blue-500/10 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400 flex items-center justify-center transition-transform group-hover:scale-110">
            <Users className="w-4 h-4" />
          </div>
        </div>

        {/* Valor Principal */}
        <div className="my-3">
          <div className="flex items-baseline gap-2">
            <span className="text-3xl sm:text-4xl font-extrabold text-slate-950 dark:text-white font-mono tracking-tight">
              {formatNumber(kpis.totalDocentesUnicos)}
            </span>
            <span className="text-xs font-semibold text-slate-400 dark:text-slate-500">
              servidores
            </span>
          </div>

          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-1.5 font-medium">
            <span className="font-mono font-semibold text-slate-700 dark:text-slate-300">
              {formatNumber(kpis.totalRegistros)}
            </span>
            <span>relatórios monitorados</span>
          </p>
        </div>

        {/* Mini Barra de Progresso Visual / Distribuição */}
        <div className="pt-3 border-t border-slate-100 dark:border-white/[0.06]">
          <div className="w-full bg-slate-100 dark:bg-white/[0.06] rounded-full h-1.5 overflow-hidden flex">
            <div 
              className="bg-emerald-500 h-full transition-all duration-500" 
              style={{ width: `${kpis.percentualNoPrazo}%` }} 
              title={`No Prazo: ${formatPercent(kpis.percentualNoPrazo)}`}
            />
            <div 
              className="bg-amber-500 h-full transition-all duration-500" 
              style={{ width: `${kpis.percentualForaDoPrazo}%` }} 
              title={`Fora do Prazo: ${formatPercent(kpis.percentualForaDoPrazo)}`}
            />
            <div 
              className="bg-rose-500 h-full transition-all duration-500" 
              style={{ width: `${kpis.percentualPendente}%` }} 
              title={`Pendente: ${formatPercent(kpis.percentualPendente)}`}
            />
          </div>
          <div className="flex justify-between items-center text-[10px] text-slate-400 dark:text-slate-500 mt-1.5 font-mono">
            <span>Cobertura 100%</span>
            <span>Base FAMES</span>
          </div>
        </div>
      </div>

      {/* Card 2: Entregue no Prazo */}
      <div
        onClick={() => onKpiClick && onKpiClick('NO_PRAZO')}
        className="group relative bg-white dark:bg-[#111319] p-5 rounded-2xl border border-slate-200/80 dark:border-white/[0.08] hover:border-emerald-500/40 dark:hover:border-emerald-500/40 shadow-xs hover:shadow-md transition-all duration-300 flex flex-col justify-between overflow-hidden cursor-pointer active:scale-[0.99]"
      >
        {/* Topo do Card */}
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-widest font-mono">
            Entregue no Prazo
          </span>
          <div className="w-8 h-8 rounded-xl bg-emerald-500/10 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center transition-transform group-hover:scale-110">
            <CheckCircle2 className="w-4 h-4" />
          </div>
        </div>

        {/* Valor Principal */}
        <div className="my-3">
          <div className="flex items-baseline gap-2">
            <span className="text-3xl sm:text-4xl font-extrabold text-emerald-600 dark:text-emerald-400 font-mono tracking-tight">
              {formatPercent(kpis.percentualNoPrazo)}
            </span>
            <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300/80 bg-emerald-500/10 px-1.5 py-0.5 rounded font-mono">
              Pontual
            </span>
          </div>

          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-1.5 font-medium">
            <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
              {formatNumber(kpis.totalEntreguesNoPrazo)}
            </span>
            <span>de {formatNumber(kpis.totalRegistros)} documentos</span>
          </p>
        </div>

        {/* Mini Barra de Progresso Visual */}
        <div className="pt-3 border-t border-slate-100 dark:border-white/[0.06]">
          <div className="w-full bg-slate-100 dark:bg-white/[0.06] rounded-full h-1.5 overflow-hidden">
            <div
              className="bg-emerald-500 h-full rounded-full transition-all duration-500"
              style={{ width: `${Math.min(100, kpis.percentualNoPrazo)}%` }}
            />
          </div>
          <div className="flex justify-between items-center text-[10px] text-slate-400 dark:text-slate-500 mt-1.5 font-mono">
            <span className="group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
              Filtrar no prazo →
            </span>
            <span className="font-bold text-emerald-600 dark:text-emerald-400">
              {formatPercent(kpis.percentualNoPrazo)}
            </span>
          </div>
        </div>
      </div>

      {/* Card 3: Percentual Entregue Geral */}
      <div
        onClick={() => onKpiClick && onKpiClick('ENTREGUE_GERAL')}
        className="group relative bg-white dark:bg-[#111319] p-5 rounded-2xl border border-slate-200/80 dark:border-white/[0.08] hover:border-blue-500/40 dark:hover:border-blue-500/40 shadow-xs hover:shadow-md transition-all duration-300 flex flex-col justify-between overflow-hidden cursor-pointer active:scale-[0.99]"
      >
        {/* Topo do Card */}
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-bold text-blue-600 dark:text-blue-400 uppercase tracking-widest font-mono">
            Percentual Entregue
          </span>
          <div className="w-8 h-8 rounded-xl bg-blue-500/10 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400 flex items-center justify-center transition-transform group-hover:scale-110">
            <Send className="w-4 h-4" />
          </div>
        </div>

        {/* Valor Principal */}
        <div className="my-3">
          <div className="flex items-baseline gap-2">
            <span className="text-3xl sm:text-4xl font-extrabold text-blue-600 dark:text-blue-400 font-mono tracking-tight">
              {formatPercent(kpis.percentualEntregue)}
            </span>
            <span className="text-[11px] font-bold uppercase tracking-wider text-blue-700 dark:text-blue-300/80 bg-blue-500/10 px-1.5 py-0.5 rounded font-mono">
              Geral
            </span>
          </div>

          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-1.5 font-medium">
            <span className="font-mono font-bold text-blue-600 dark:text-blue-400">
              {formatNumber(kpis.totalEntregues)}
            </span>
            <span>docs enviados (prazo + fora)</span>
          </p>
        </div>

        {/* Mini Barra de Progresso Visual */}
        <div className="pt-3 border-t border-slate-100 dark:border-white/[0.06]">
          <div className="w-full bg-slate-100 dark:bg-white/[0.06] rounded-full h-1.5 overflow-hidden">
            <div
              className="bg-blue-500 h-full rounded-full transition-all duration-500"
              style={{ width: `${Math.min(100, kpis.percentualEntregue)}%` }}
            />
          </div>
          <div className="flex justify-between items-center text-[10px] text-slate-400 dark:text-slate-500 mt-1.5 font-mono">
            <span className="group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
              Filtrar entregues →
            </span>
            <span className="font-bold text-blue-600 dark:text-blue-400">
              {formatPercent(kpis.percentualEntregue)}
            </span>
          </div>
        </div>
      </div>

      {/* Card 4: Percentual Pendente */}
      <div
        onClick={() => onKpiClick && onKpiClick('PENDENTE')}
        className="group relative bg-white dark:bg-[#111319] p-5 rounded-2xl border border-slate-200/80 dark:border-white/[0.08] hover:border-rose-500/40 dark:hover:border-rose-500/40 shadow-xs hover:shadow-md transition-all duration-300 flex flex-col justify-between overflow-hidden cursor-pointer active:scale-[0.99]"
      >
        {/* Topo do Card */}
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-bold text-rose-600 dark:text-rose-400 uppercase tracking-widest font-mono">
            Percentual Pendente
          </span>
          <div className="w-8 h-8 rounded-xl bg-rose-500/10 dark:bg-rose-500/20 text-rose-600 dark:text-rose-400 flex items-center justify-center transition-transform group-hover:scale-110">
            <AlertCircle className="w-4 h-4" />
          </div>
        </div>

        {/* Valor Principal */}
        <div className="my-3">
          <div className="flex items-baseline gap-2">
            <span className="text-3xl sm:text-4xl font-extrabold text-rose-600 dark:text-rose-400 font-mono tracking-tight">
              {formatPercent(kpis.percentualPendente)}
            </span>
            <span className="text-[11px] font-bold uppercase tracking-wider text-rose-700 dark:text-rose-300/80 bg-rose-500/10 px-1.5 py-0.5 rounded font-mono">
              Atraso
            </span>
          </div>

          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-1.5 font-medium">
            <span className="font-mono font-bold text-rose-600 dark:text-rose-400">
              {formatNumber(kpis.totalPendentes)}
            </span>
            <span>não regularizados</span>
          </p>
        </div>

        {/* Mini Barra de Progresso Visual */}
        <div className="pt-3 border-t border-slate-100 dark:border-white/[0.06]">
          <div className="w-full bg-slate-100 dark:bg-white/[0.06] rounded-full h-1.5 overflow-hidden">
            <div
              className="bg-rose-500 h-full rounded-full transition-all duration-500"
              style={{ width: `${Math.min(100, kpis.percentualPendente)}%` }}
            />
          </div>
          <div className="flex justify-between items-center text-[10px] text-slate-400 dark:text-slate-500 mt-1.5 font-mono">
            <span className="group-hover:text-rose-600 dark:group-hover:text-rose-400 transition-colors">
              Filtrar pendências →
            </span>
            <span className="font-bold text-rose-600 dark:text-rose-400">
              {formatPercent(kpis.percentualPendente)}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};
