import React from 'react';
import { 
  Calendar, 
  CheckCircle, 
  Clock, 
  Filter, 
  RotateCcw, 
  User, 
  Users, 
  Layers, 
  AlertCircle 
} from 'lucide-react';
import { FilterState } from '../types';

interface FiltersBarProps {
  filters: FilterState;
  onFilterChange: (key: keyof FilterState, value: string) => void;
  onClearFilters: () => void;
  isFiltered: boolean;
  availableAnos: number[];
  availableMeses: string[];
  availableDocentes: string[];
  totalFilteredCount: number;
  totalOriginalCount: number;
}

export const FiltersBar: React.FC<FiltersBarProps> = ({
  filters,
  onFilterChange,
  onClearFilters,
  isFiltered,
  availableAnos,
  availableMeses,
  availableDocentes,
  totalFilteredCount,
  totalOriginalCount
}) => {
  const percentage = totalOriginalCount > 0 
    ? Math.round((totalFilteredCount / totalOriginalCount) * 100) 
    : 100;

  return (
    <section className="bg-white dark:bg-[#111319] rounded-2xl p-4 sm:p-5 border border-slate-200/80 dark:border-white/[0.08] shadow-xs transition-colors">
      {/* Cabeçalho da Barra de Filtros */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3.5 mb-3.5 border-b border-slate-100 dark:border-white/[0.06]">
        <div className="flex items-center gap-2.5">
          <div className="p-1.5 rounded-lg bg-blue-500/10 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400">
            <Filter className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200">
                Painel de Filtros Globais
              </h2>
              {isFiltered && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20">
                  {totalFilteredCount} de {totalOriginalCount} registros ({percentage}%)
                </span>
              )}
            </div>
            <p className="text-[11px] text-slate-400 dark:text-slate-500 font-normal">
              Refine a análise selecionando ano, período, servidor ou status de entrega
            </p>
          </div>
        </div>

        {isFiltered && (
          <button
            onClick={onClearFilters}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/40 dark:hover:bg-rose-900/50 text-rose-600 dark:text-rose-400 border border-rose-200/60 dark:border-rose-800/60 transition-all cursor-pointer active:scale-95 self-start sm:self-auto"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Limpar filtros</span>
          </button>
        )}
      </div>

      {/* Grid de Controles de Seleção */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {/* Filtro: Ano */}
        <div className="space-y-1">
          <label className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 font-mono">
            <Calendar className="w-3 h-3 text-slate-400" />
            <span>Ano Base</span>
          </label>
          <div className="relative">
            <select
              value={filters.ano}
              onChange={e => onFilterChange('ano', e.target.value)}
              className="w-full bg-slate-50 dark:bg-white/[0.04] hover:bg-slate-100/80 dark:hover:bg-white/[0.07] border border-slate-200 dark:border-white/[0.08] text-xs font-semibold rounded-xl px-3 py-2 text-slate-800 dark:text-slate-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none appearance-none cursor-pointer transition-all"
            >
              <option value="ALL">Todos os Anos</option>
              {availableAnos.map(ano => (
                <option key={ano} value={String(ano)}>
                  Ano {ano}
                </option>
              ))}
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-slate-400">
              <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 20 20">
                <path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" />
              </svg>
            </div>
          </div>
        </div>

        {/* Filtro: Mês */}
        <div className="space-y-1">
          <label className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 font-mono">
            <Clock className="w-3 h-3 text-slate-400" />
            <span>Mês de Referência</span>
          </label>
          <div className="relative">
            <select
              value={filters.mes}
              onChange={e => onFilterChange('mes', e.target.value)}
              className="w-full bg-slate-50 dark:bg-white/[0.04] hover:bg-slate-100/80 dark:hover:bg-white/[0.07] border border-slate-200 dark:border-white/[0.08] text-xs font-semibold rounded-xl px-3 py-2 text-slate-800 dark:text-slate-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none appearance-none cursor-pointer transition-all"
            >
              <option value="ALL">Todos os Meses</option>
              {availableMeses.map(mes => (
                <option key={mes} value={mes}>
                  {mes}
                </option>
              ))}
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-slate-400">
              <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 20 20">
                <path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" />
              </svg>
            </div>
          </div>
        </div>

        {/* Filtro: Servidor */}
        <div className="space-y-1">
          <label className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 font-mono">
            <User className="w-3 h-3 text-slate-400" />
            <span>Servidor ({availableDocentes.length})</span>
          </label>
          <div className="relative">
            <select
              value={filters.docente}
              onChange={e => onFilterChange('docente', e.target.value)}
              className="w-full bg-slate-50 dark:bg-white/[0.04] hover:bg-slate-100/80 dark:hover:bg-white/[0.07] border border-slate-200 dark:border-white/[0.08] text-xs font-semibold rounded-xl px-3 py-2 text-slate-800 dark:text-slate-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none appearance-none cursor-pointer transition-all truncate"
            >
              <option value="ALL">Todos os Servidores</option>
              {availableDocentes.map(d => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-slate-400">
              <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 20 20">
                <path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" />
              </svg>
            </div>
          </div>
        </div>

        {/* Filtro: Status de Entrega */}
        <div className="space-y-1">
          <label className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 font-mono">
            <CheckCircle className="w-3 h-3 text-slate-400" />
            <span>Status Regulamentar</span>
          </label>
          <div className="relative">
            <select
              value={filters.status}
              onChange={e => onFilterChange('status', e.target.value)}
              className="w-full bg-slate-50 dark:bg-white/[0.04] hover:bg-slate-100/80 dark:hover:bg-white/[0.07] border border-slate-200 dark:border-white/[0.08] text-xs font-semibold rounded-xl px-3 py-2 text-slate-800 dark:text-slate-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none appearance-none cursor-pointer transition-all"
            >
              <option value="ALL">Todos os Status</option>
              <option value="NO_PRAZO">No Prazo</option>
              <option value="FORA_DO_PRAZO">Fora do Prazo</option>
              <option value="PENDENTE">Pendente</option>
              <option value="ENTREGUE_GERAL">Entregues Geral</option>
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-slate-400">
              <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 20 20">
                <path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" />
              </svg>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
