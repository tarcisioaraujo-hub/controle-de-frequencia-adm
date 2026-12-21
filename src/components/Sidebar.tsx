import React from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Code2,
  FileSpreadsheet,
  LayoutDashboard,
  PieChart,
  Sparkles,
  TrendingUp,
  SlidersHorizontal
} from 'lucide-react';
import { ViewTab } from '../types';

interface SidebarProps {
  currentTab: ViewTab;
  onTabChange: (tab: ViewTab) => void;
  totalRecordsCount: number;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentTab,
  onTabChange,
  totalRecordsCount,
  isCollapsed,
  onToggleCollapse
}) => {
  interface NavItem {
    id: ViewTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    description: string;
    badge?: number;
  }

  const navItems: NavItem[] = [
    {
      id: 'dashboard',
      label: 'Visão Geral',
      icon: LayoutDashboard,
      description: 'Painel executivo com status e volumes'
    },
    {
      id: 'indicadores',
      label: 'Indicadores & Metas',
      icon: PieChart,
      description: 'Taxa de conformidade e docentes'
    },
    {
      id: 'historico',
      label: 'Série Histórica',
      icon: TrendingUp,
      description: 'Evolução temporal mês a mês'
    },
    {
      id: 'registros',
      label: 'Controle Individual',
      icon: ClipboardList,
      description: 'Auditoria de protocolos E-Docs',
      badge: totalRecordsCount
    }
  ];

  return (
    <aside
      className={`relative bg-white dark:bg-[#0c0e14] border-r border-slate-200/80 dark:border-white/[0.08] transition-all duration-300 flex flex-col justify-between shrink-0 z-30 ${
        isCollapsed ? 'w-20' : 'w-64'
      }`}
    >
      {/* Botão de Toggle Lateral Flutuante */}
      <button
        onClick={onToggleCollapse}
        className="absolute -right-3 top-7 w-6 h-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/[0.12] rounded-full shadow-xs flex items-center justify-center text-slate-500 hover:text-slate-900 dark:hover:text-white z-40 transition-transform active:scale-90 cursor-pointer"
        title={isCollapsed ? 'Expandir barra lateral' : 'Recolher barra lateral'}
      >
        {isCollapsed ? <ChevronRight className="w-3.5 h-3.5" /> : <ChevronLeft className="w-3.5 h-3.5" />}
      </button>

      {/* Navegação Superior */}
      <div className="p-3 space-y-4">
        {!isCollapsed ? (
          <div className="px-3 pt-2 flex items-center justify-between">
            <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest font-mono">
              Módulos do Sistema
            </span>
          </div>
        ) : (
          <div className="h-4" />
        )}

        <nav className="space-y-1">
          {navItems.map(item => {
            const Icon = item.icon;
            const isActive = currentTab === item.id;

            return (
              <button
                key={item.id}
                onClick={() => onTabChange(item.id)}
                title={isCollapsed ? `${item.label} — ${item.description}` : undefined}
                className={`group relative w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all duration-200 cursor-pointer ${
                  isActive
                    ? 'bg-slate-950 text-white dark:bg-white dark:text-slate-950 shadow-xs'
                    : 'text-slate-600 hover:text-slate-950 hover:bg-slate-100/80 dark:text-slate-400 dark:hover:text-white dark:hover:bg-white/[0.05]'
                } ${isCollapsed ? 'justify-center px-0' : ''}`}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
                    isActive ? 'scale-110' : 'group-hover:scale-105 opacity-70 group-hover:opacity-100'
                  }`}
                />

                {!isCollapsed && (
                  <div className="flex-1 flex items-center justify-between overflow-hidden text-left">
                    <span className="truncate">{item.label}</span>

                    {item.badge !== undefined && (
                      <span
                        className={`ml-2 px-2 py-0.5 text-[10px] font-bold font-mono rounded-full ${
                          isActive
                            ? 'bg-white/20 text-white dark:bg-black/10 dark:text-slate-900'
                            : 'bg-slate-100 dark:bg-white/[0.08] text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </div>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Rodapé da Sidebar */}
      <div className="p-3 border-t border-slate-100 dark:border-white/[0.06]">
        {!isCollapsed ? (
          <div className="p-3 rounded-xl bg-slate-50/90 dark:bg-white/[0.03] border border-slate-200/60 dark:border-white/[0.05]">
            <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono">
              <span>SISTEMA REGULAMENTAR</span>
              <span className="text-emerald-600 dark:text-emerald-400 font-bold">ONLINE</span>
            </div>
            <p className="text-xs font-bold text-slate-800 dark:text-slate-200 mt-1">
              Controle de Frequência
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              FAMES • Versão 2.5
            </p>
          </div>
        ) : (
          <div className="flex justify-center py-1 text-[10px] font-mono text-slate-400">
            v2.5
          </div>
        )}
      </div>
    </aside>
  );
};
