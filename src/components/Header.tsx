import React from 'react';
import { 
  Moon, 
  RefreshCw, 
  Sun
} from 'lucide-react';
import { APP_CONFIG } from '../config/env';
import { ThemeMode } from '../types';
import { formatTime } from '../utils/formatters';
import { FamesLogo } from './FamesLogo';

interface HeaderProps {
  lastUpdated: Date | null;
  refreshing: boolean;
  onRefresh: () => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  dataSource?: string;
}

export const Header: React.FC<HeaderProps> = ({
  lastUpdated,
  refreshing,
  onRefresh,
  theme,
  onToggleTheme,
  dataSource = 'Google Sheets'
}) => {
  return (
    <header className="sticky top-0 z-40 bg-white/80 dark:bg-[#090a0f]/80 backdrop-blur-md border-b border-slate-200/80 dark:border-white/[0.08] px-4 sm:px-6 lg:px-8 py-3 transition-colors">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        {/* Lado Esquerdo: Brand & Identidade Institucional */}
        <div className="flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-950 flex items-center justify-center p-2 shadow-xs ring-1 ring-slate-900/10 dark:ring-white/20">
            <FamesLogo className="w-6 h-6" />
          </div>
          
          <div>
            <h1 className="text-sm sm:text-base font-bold tracking-tight text-slate-950 dark:text-white leading-tight">
              {APP_CONFIG.appName}
            </h1>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1.5 font-medium mt-0.5">
              <span>{APP_CONFIG.institutionName}</span>
              <span className="text-slate-300 dark:text-slate-600">•</span>
              <span className="hidden sm:inline">{APP_CONFIG.institutionSubtitle}</span>
            </p>
          </div>
        </div>

        {/* Lado Direito: Live Status, Sincronização e Ações */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          {/* Badge de Sincronização Live */}
          <div 
            className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-100/90 dark:bg-white/[0.05] border border-slate-200/80 dark:border-white/[0.08] text-xs"
            title={`Fonte de dados ativa: ${dataSource}`}
          >
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <span className="text-slate-500 dark:text-slate-400 text-[11px] font-medium">
              Sincronizado:
            </span>
            <span className="font-mono font-semibold text-slate-800 dark:text-slate-200 text-[11px]">
              {formatTime(lastUpdated)}
            </span>
          </div>

          {/* Botão de Atualizar Dados estilo Linear */}
          <button
            onClick={onRefresh}
            disabled={refreshing}
            className="group relative inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-950 text-xs font-semibold shadow-xs hover:shadow transition-all disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer active:scale-95"
            title="Recarregar dados da planilha em tempo real"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : 'group-hover:rotate-45'} transition-transform duration-300`} />
            <span className="hidden sm:inline">{refreshing ? 'Sincronizando...' : 'Sincronizar'}</span>
          </button>

          {/* Alternador de Tema */}
          <button
            onClick={onToggleTheme}
            title={theme === 'dark' ? 'Ativar Tema Claro' : 'Ativar Tema Escuro'}
            className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200/80 dark:bg-white/[0.05] dark:hover:bg-white/[0.1] text-slate-700 dark:text-slate-300 border border-slate-200/80 dark:border-white/[0.08] transition-all cursor-pointer"
          >
            {theme === 'dark' ? (
              <Sun className="w-4 h-4 text-amber-400 transition-transform duration-300 hover:rotate-45" />
            ) : (
              <Moon className="w-4 h-4 text-slate-700 transition-transform duration-300 hover:-rotate-12" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
