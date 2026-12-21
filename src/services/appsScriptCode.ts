export const APPS_SCRIPT_CODE_GS = `/**
 * =========================================================================
 * RELATÓRIO DE FREQUÊNCIA - GESTÃO DE ENTREGAS DOCENTES (FAMES)
 * =========================================================================
 * Plataforma: Google Apps Script & Google Sheets
 * ID da Planilha: 15HF7yaipJwHvzy9Y5SbJAsBnfmsl_uDw9dtxQAIuHrg
 * =========================================================================
 */

const SPREADSHEET_ID = "15HF7yaipJwHvzy9Y5SbJAsBnfmsl_uDw9dtxQAIuHrg";
const SHEET_NAME = ""; // Deixe vazio para usar a primeira aba ativa ou informe o nome exato

function doGet(e) {
  var template = HtmlService.createTemplateFromFile('Index');
  return template.evaluate()
    .setTitle('Relatório de Frequência | FAMES')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1.0')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

function include(filename) {
  return HtmlService.createHtmlOutputFromFile(filename).getContent();
}

function getDashboardData() {
  try {
    var ss = SPREADSHEET_ID ? SpreadsheetApp.openById(SPREADSHEET_ID) : SpreadsheetApp.getActiveSpreadsheet();
    var sheet = SHEET_NAME ? ss.getSheetByName(SHEET_NAME) : ss.getSheets()[0];
    
    if (!sheet) {
      return { success: false, error: "Aba da planilha não encontrada." };
    }
    
    var values = sheet.getDataRange().getValues();
    if (!values || values.length < 2) {
      return { success: false, error: "A planilha está vazia ou não possui linhas de dados." };
    }
    
    var rawHeaders = values[0];
    var headers = rawHeaders.map(function(h) {
      return String(h || '')
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\\u0300-\\u036f]/g, '')
        .replace(/[^a-z0-9]/g, '')
        .trim();
    });
    
    var idxAno = headers.indexOf('ano');
    var idxMes = headers.indexOf('mes');
    var idxDocente = headers.indexOf('docente');
    if (idxDocente === -1) idxDocente = headers.indexOf('nome');
    
    var idxEdocs = -1;
    var idxPrazo = -1;
    var idxEntregue = -1;
    var idxPendente = -1;
    
    headers.forEach(function(h, index) {
      if (h.indexOf('edoc') !== -1 || h.indexOf('registro') !== -1) idxEdocs = index;
      if (h.indexOf('prazo') !== -1) idxPrazo = index;
      else if (h === 'entregue' || (h.indexOf('entregue') !== -1 && h.indexOf('prazo') === -1)) idxEntregue = index;
      if (h.indexOf('pendente') !== -1) idxPendente = index;
    });
    
    var missing = [];
    if (idxAno === -1) missing.push("ANO");
    if (idxMes === -1) missing.push("MES");
    if (idxDocente === -1) missing.push("DOCENTE");
    if (idxPrazo === -1) missing.push("ENTREGUE NO PRAZO");
    if (idxEntregue === -1) missing.push("ENTREGUE");
    if (idxPendente === -1) missing.push("PENDENTES");
    
    if (missing.length > 0) {
      return {
        success: false,
        error: "Colunas obrigatórias ausentes na planilha: " + missing.join(", ")
      };
    }
    
    var records = [];
    
    for (var i = 1; i < values.length; i++) {
      var row = values[i];
      var anoVal = parseInt(row[idxAno], 10);
      var mesVal = String(row[idxMes] || '').trim().toUpperCase();
      var docenteVal = String(row[idxDocente] || '').trim().toUpperCase();
      var edocsVal = idxEdocs !== -1 ? String(row[idxEdocs] || '').trim() : '';
      
      var rawPrazo = String(row[idxPrazo]).trim();
      var rawEntregue = String(row[idxEntregue]).trim();
      var rawPendente = String(row[idxPendente]).trim();
      
      var prazoVal = (rawPrazo === '1' || rawPrazo.toLowerCase() === 'sim' || rawPrazo.toLowerCase() === 'true') ? 1 : 0;
      var entregueVal = (rawEntregue === '1' || rawEntregue.toLowerCase() === 'sim' || rawEntregue.toLowerCase() === 'true') ? 1 : 0;
      var pendenteVal = (rawPendente === '1' || rawPendente.toLowerCase() === 'sim' || rawPendente.toLowerCase() === 'true') ? 1 : 0;
      
      if (!anoVal || !mesVal || !docenteVal) continue;
      
      var status = 'PENDENTE';
      if (prazoVal === 1) {
        status = 'NO_PRAZO';
      } else if (entregueVal === 1) {
        status = 'FORA_DO_PRAZO';
      }
      
      records.push({
        id: anoVal + '-' + mesVal + '-' + docenteVal + '-' + i,
        ano: anoVal,
        mes: mesVal,
        docente: docenteVal,
        edocs: edocsVal,
        entregueNoPrazo: prazoVal,
        entregue: entregueVal,
        pendentes: pendenteVal,
        status: status
      });
    }
    
    return {
      success: true,
      total: records.length,
      records: records,
      timestamp: new Date().toISOString()
    };
    
  } catch (err) {
    return {
      success: false,
      error: "Falha na leitura dos dados da planilha: " + err.toString()
    };
  }
}
`;

export const APPS_SCRIPT_INDEX_HTML = `<!DOCTYPE html>
<html lang="pt-BR" class="h-full">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Relatório de Frequência | FAMES</title>
  
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=JetBrains+Mono:wght@500;700&display=swap" rel="stylesheet">
  
  <script src="https://cdn.tailwindcss.com"></script>
  <script>
    tailwind.config = {
      darkMode: 'class',
      theme: {
        extend: {
          fontFamily: {
            sans: ['"Plus Jakarta Sans"', 'sans-serif'],
            mono: ['"JetBrains Mono"', 'monospace']
          }
        }
      }
    }
  </script>
  
  <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
  <script src="https://unpkg.com/lucide@latest"></script>
  
  <style>
    body { font-family: 'Plus Jakarta Sans', sans-serif; }
    ::-webkit-scrollbar { width: 6px; height: 6px; }
    ::-webkit-scrollbar-track { background: transparent; }
    ::-webkit-scrollbar-thumb { background: rgba(156, 163, 175, 0.4); border-radius: 4px; }
    ::-webkit-scrollbar-thumb:hover { background: rgba(156, 163, 175, 0.7); }
    .fade-in { animation: fadeIn 0.2s ease-in-out; }
    @keyframes fadeIn { from { opacity: 0; transform: translateY(3px); } to { opacity: 1; transform: translateY(0); } }
  </style>
</head>

<body class="bg-slate-50 text-slate-800 dark:bg-slate-950 dark:text-slate-100 min-h-screen transition-colors duration-200 antialiased flex flex-col">

  <!-- CABEÇALHO COM LOGO OFICIAL FAMES -->
  <header class="sticky top-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur border-b border-slate-200/80 dark:border-slate-800 px-4 sm:px-6 lg:px-8 py-3 flex flex-wrap items-center justify-between gap-4 transition-colors">
    <div class="flex items-center gap-3.5">
      <div class="flex items-center gap-3">
        <div class="w-11 h-11 rounded-xl bg-slate-900 dark:bg-white p-2 shadow-md shadow-slate-900/10 dark:shadow-white/5 flex items-center justify-center transition-transform hover:scale-105 shrink-0">
          <svg viewBox="0 0 90 90" fill="currentColor" xmlns="http://www.w3.org/2000/svg" class="w-full h-full text-white dark:text-slate-900">
            <path d="M 0 90 L 0 0 L 90 0 L 90 90 L 80 90 L 80 10 L 10 10 L 10 90 Z" />
            <path d="M 20 90 L 20 20 L 70 20 L 70 90 L 60 90 L 60 30 L 30 30 L 30 90 Z" />
            <path d="M 40 90 L 40 40 L 50 40 L 50 90 Z" />
          </svg>
        </div>

        <div>
          <h1 class="text-base sm:text-lg font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight">
            Relatório de Frequência
          </h1>
          <p class="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5 mt-0.5 font-medium">
            <span>Faculdade de Música do Espírito Santo</span>
            <span>•</span>
            <span>Governo do Estado do ES</span>
          </p>
        </div>
      </div>
    </div>

    <!-- CONTROLES: HORÁRIO, ATUALIZAR, TEMA -->
    <div class="flex items-center gap-2 sm:gap-3 ml-auto flex-wrap">
      <div class="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300 font-medium">
        <span class="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
        <span>Última atualização:</span>
        <span id="lblLastUpdated" class="font-mono font-bold text-blue-600 dark:text-blue-400">--:--:--</span>
      </div>

      <button id="btnRefresh" onclick="loadDashboardData()" class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 active:scale-95 text-white text-xs font-semibold shadow-sm shadow-blue-500/25 transition cursor-pointer">
        <i data-lucide="refresh-cw" id="iconRefresh" class="w-3.5 h-3.5"></i>
        <span id="lblRefreshBtn">Atualizar dados</span>
      </button>

      <button id="btnThemeToggle" onclick="toggleTheme()" title="Alternar Tema" class="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 transition cursor-pointer">
        <i data-lucide="sun" id="iconSun" class="w-4 h-4 text-amber-400 hidden dark:block"></i>
        <i data-lucide="moon" id="iconMoon" class="w-4 h-4 text-slate-700 block dark:hidden"></i>
      </button>
    </div>
  </header>

  <div class="flex-1 flex overflow-hidden">
    <!-- MENU LATERAL (SIDEBAR) -->
    <aside id="sidebar" class="relative bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 transition-all duration-300 flex flex-col justify-between shrink-0 z-20 w-64">
      <button onclick="toggleSidebar()" id="btnToggleSidebar" title="Recolher Menu" class="absolute -right-3 top-6 w-6 h-6 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-full shadow-sm flex items-center justify-center text-slate-500 hover:text-blue-600 dark:hover:text-blue-400 z-30 transition cursor-pointer">
        <i data-lucide="chevron-left" id="iconSidebarChevron" class="w-3.5 h-3.5"></i>
      </button>

      <div class="p-3 space-y-1">
        <div id="sidebarHeader" class="px-3 py-2 text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
          Navegação Executiva
        </div>
        
        <nav class="space-y-1">
          <button onclick="switchTab('dashboard')" id="tab-dashboard" class="tab-btn w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer bg-blue-50 text-blue-700 dark:bg-blue-950/70 dark:text-blue-300 shadow-xs">
            <i data-lucide="layout-dashboard" class="w-4 h-4 shrink-0 text-blue-600 dark:text-blue-400"></i>
            <span class="tab-text truncate">Dashboard</span>
          </button>

          <button onclick="switchTab('indicadores')" id="tab-indicadores" class="tab-btn w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer text-slate-600 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-white dark:hover:bg-slate-800/70">
            <i data-lucide="pie-chart" class="w-4 h-4 shrink-0 text-slate-500 dark:text-slate-400"></i>
            <span class="tab-text truncate">Indicadores</span>
          </button>

          <button onclick="switchTab('historico')" id="tab-historico" class="tab-btn w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer text-slate-600 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-white dark:hover:bg-slate-800/70">
            <i data-lucide="trending-up" class="w-4 h-4 shrink-0 text-slate-500 dark:text-slate-400"></i>
            <span class="tab-text truncate">Análise Histórica</span>
          </button>

          <button onclick="switchTab('registros')" id="tab-registros" class="tab-btn w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer text-slate-600 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-white dark:hover:bg-slate-800/70">
            <i data-lucide="clipboard-list" class="w-4 h-4 shrink-0 text-slate-500 dark:text-slate-400"></i>
            <div class="tab-text flex-1 flex items-center justify-between overflow-hidden">
              <span class="truncate">Controle de registros</span>
              <span id="badgeSidebarCount" class="ml-2 px-1.5 py-0.5 text-[10px] font-bold rounded-md bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">0</span>
            </div>
          </button>
        </nav>
      </div>
    </aside>

    <!-- ÁREA PRINCIPAL -->
    <main class="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">

      <!-- BARRA DE FILTROS GLOBAIS -->
      <section class="bg-white dark:bg-slate-900 rounded-2xl p-3.5 sm:p-4 border border-slate-200/80 dark:border-slate-800 shadow-xs transition-colors">
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-3">
          <!-- Filtro 1: Ano -->
          <div>
            <label class="block text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">Ano</label>
            <div class="relative">
              <select id="filter-ano" onchange="applyFilters()" class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold rounded-xl pl-3 pr-8 py-2 text-slate-800 dark:text-slate-200 focus:ring-2 focus:ring-blue-500 outline-none appearance-none cursor-pointer">
                <option value="ALL">Todos os Anos</option>
              </select>
              <div class="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2.5 text-slate-400">
                <svg class="w-3.5 h-3.5 fill-current" viewBox="0 0 20 20"><path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" /></svg>
              </div>
            </div>
          </div>

          <!-- Filtro 2: Mês -->
          <div>
            <label class="block text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">Mês</label>
            <div class="relative">
              <select id="filter-mes" onchange="applyFilters()" class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold rounded-xl pl-3 pr-8 py-2 text-slate-800 dark:text-slate-200 focus:ring-2 focus:ring-blue-500 outline-none appearance-none cursor-pointer">
                <option value="ALL">Todos os Meses</option>
              </select>
              <div class="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2.5 text-slate-400">
                <svg class="w-3.5 h-3.5 fill-current" viewBox="0 0 20 20"><path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" /></svg>
              </div>
            </div>
          </div>

          <!-- Filtro 3: Docente -->
          <div class="sm:col-span-2 lg:col-span-2 xl:col-span-1">
            <label class="block text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">Docente</label>
            <div class="relative">
              <select id="filter-docente" onchange="applyFilters()" class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold rounded-xl pl-3 pr-8 py-2 text-slate-800 dark:text-slate-200 focus:ring-2 focus:ring-blue-500 outline-none appearance-none cursor-pointer truncate">
                <option value="ALL">Todos os Docentes</option>
              </select>
              <div class="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2.5 text-slate-400">
                <svg class="w-3.5 h-3.5 fill-current" viewBox="0 0 20 20"><path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" /></svg>
              </div>
            </div>
          </div>

          <!-- Filtro 4: Status -->
          <div>
            <label class="block text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">Status de Entrega</label>
            <div class="relative">
              <select id="filter-status" onchange="applyFilters()" class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold rounded-xl pl-3 pr-8 py-2 text-slate-800 dark:text-slate-200 focus:ring-2 focus:ring-blue-500 outline-none appearance-none cursor-pointer">
                <option value="ALL">Todos os Status</option>
                <option value="NO_PRAZO">No Prazo</option>
                <option value="FORA_DO_PRAZO">Fora do Prazo</option>
                <option value="PENDENTE">Pendente</option>
                <option value="ENTREGUE_GERAL">Entregues Geral</option>
              </select>
              <div class="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2.5 text-slate-400">
                <svg class="w-3.5 h-3.5 fill-current" viewBox="0 0 20 20"><path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" /></svg>
              </div>
            </div>
          </div>

          <!-- Botão Limpar Filtros -->
          <div class="flex items-end">
            <button onclick="clearFilters()" id="btn-clear-filters" class="w-full flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition duration-150 cursor-pointer bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-600 border border-slate-200/60 dark:border-slate-800">
              <i data-lucide="rotate-ccw" class="w-3.5 h-3.5"></i>
              <span>Limpar Filtros</span>
            </button>
          </div>
        </div>
      </section>

      <!-- 4 CARDS DE KPIS EXECUTIVOS -->
      <section class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
        <!-- KPI 1: Total Docentes -->
        <div class="bg-white dark:bg-slate-900 p-4 sm:p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs transition-all hover:shadow-md relative overflow-hidden flex flex-col justify-between">
          <div class="flex items-center justify-between">
            <span class="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Total de Docentes</span>
            <div class="p-2 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400">
              <i data-lucide="users" class="w-5 h-5"></i>
            </div>
          </div>
          <div class="mt-3">
            <div id="kpiTotalDocentes" class="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight font-mono">--</div>
          </div>
          <div class="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-500 to-indigo-600"></div>
        </div>

        <!-- KPI 2: Entregue no Prazo -->
        <div class="bg-white dark:bg-slate-900 p-4 sm:p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs transition-all hover:shadow-md relative overflow-hidden flex flex-col justify-between">
          <div class="flex items-center justify-between">
            <span class="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">Entregue no Prazo</span>
            <div class="p-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400">
              <i data-lucide="check-circle-2" class="w-5 h-5"></i>
            </div>
          </div>
          <div class="mt-3">
            <div id="kpiNoPrazoPct" class="text-3xl font-extrabold text-emerald-600 dark:text-emerald-400 tracking-tight font-mono">--%</div>
          </div>
          <div class="absolute bottom-0 left-0 right-0 h-1 bg-emerald-500"></div>
        </div>

        <!-- KPI 3: Percentual Entregue -->
        <div class="bg-white dark:bg-slate-900 p-4 sm:p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs transition-all hover:shadow-md relative overflow-hidden flex flex-col justify-between">
          <div class="flex items-center justify-between">
            <span class="text-[11px] font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wider">Percentual Entregue</span>
            <div class="p-2 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400">
              <i data-lucide="send" class="w-5 h-5"></i>
            </div>
          </div>
          <div class="mt-3">
            <div id="kpiEntreguePct" class="text-3xl font-extrabold text-blue-600 dark:text-blue-400 tracking-tight font-mono">--%</div>
          </div>
          <div class="absolute bottom-0 left-0 right-0 h-1 bg-blue-500"></div>
        </div>

        <!-- KPI 4: Percentual Pendente -->
        <div class="bg-white dark:bg-slate-900 p-4 sm:p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs transition-all hover:shadow-md relative overflow-hidden flex flex-col justify-between">
          <div class="flex items-center justify-between">
            <span class="text-[11px] font-bold text-rose-600 dark:text-rose-400 uppercase tracking-wider">Percentual Pendente</span>
            <div class="p-2 rounded-xl bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400">
              <i data-lucide="alert-circle" class="w-5 h-5"></i>
            </div>
          </div>
          <div class="mt-3">
            <div id="kpiPendentePct" class="text-3xl font-extrabold text-rose-600 dark:text-rose-400 tracking-tight font-mono">--%</div>
          </div>
          <div class="absolute bottom-0 left-0 right-0 h-1 bg-rose-500"></div>
        </div>
      </section>

      <!-- VIEW 1: DASHBOARD -->
      <div id="view-dashboard" class="space-y-6 fade-in">
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <!-- Rosca: Distribuição de Status -->
          <div class="bg-white dark:bg-slate-900 p-5 sm:p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs flex flex-col justify-between">
            <div class="flex items-center justify-between mb-2">
              <div>
                <h2 class="text-sm font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
                  <i data-lucide="pie-chart" class="w-4 h-4 text-blue-600 dark:text-blue-400"></i>
                  Distribuição de Status
                </h2>
                <p class="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1 mt-0.5">
                  <span>Clique em uma fatia para filtrar</span>
                  <span id="lblFiltroStatusAtivo" class="hidden text-blue-600 dark:text-blue-400 font-bold">• Filtro ativo</span>
                </p>
              </div>
              <span id="badgeTotalRegistrosDocs" class="px-2 py-1 bg-slate-100 dark:bg-slate-800 text-[11px] font-mono font-bold rounded-lg text-slate-600 dark:text-slate-300">0 docs</span>
            </div>

            <div class="relative flex-1 flex items-center justify-center min-h-[240px] my-2 cursor-pointer">
              <canvas id="chartDashboardDonut"></canvas>
              <div class="absolute inset-0 flex flex-col items-center justify-center pointer-events-none pb-8">
                <span id="lblCenterEntreguesPct" class="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white font-mono">0.0%</span>
                <span class="text-[10px] uppercase tracking-wider font-bold text-slate-400">Entregues</span>
              </div>
            </div>

            <div class="grid grid-cols-3 gap-2 pt-3 border-t border-slate-100 dark:border-slate-800 text-center">
              <button onclick="setStatusFilterDirect('NO_PRAZO')" id="btnStatusNoPrazo" class="p-2 rounded-xl transition cursor-pointer text-center bg-emerald-50/70 hover:bg-emerald-100/70 dark:bg-emerald-950/30">
                <span class="text-[10px] font-bold block text-emerald-700 dark:text-emerald-300">No Prazo</span>
                <span id="lblBtnPrazoVal" class="text-xs font-mono font-extrabold text-emerald-600 dark:text-emerald-400">0 (0%)</span>
              </button>

              <button onclick="setStatusFilterDirect('FORA_DO_PRAZO')" id="btnStatusForaPrazo" class="p-2 rounded-xl transition cursor-pointer text-center bg-amber-50/70 hover:bg-amber-100/70 dark:bg-amber-950/30">
                <span class="text-[10px] font-bold block text-amber-700 dark:text-amber-300">Fora Prazo</span>
                <span id="lblBtnForaVal" class="text-xs font-mono font-extrabold text-amber-600 dark:text-amber-400">0 (0%)</span>
              </button>

              <button onclick="setStatusFilterDirect('PENDENTE')" id="btnStatusPendente" class="p-2 rounded-xl transition cursor-pointer text-center bg-rose-50/70 hover:bg-rose-100/70 dark:bg-rose-950/30">
                <span class="text-[10px] font-bold block text-rose-700 dark:text-rose-300">Pendente</span>
                <span id="lblBtnPendenteVal" class="text-xs font-mono font-extrabold text-rose-600 dark:text-rose-400">0 (0%)</span>
              </button>
            </div>
          </div>

          <!-- Gráfico de Volume por Período (Barras Empilhadas) -->
          <div class="lg:col-span-2 bg-white dark:bg-slate-900 p-5 sm:p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs flex flex-col justify-between">
            <div class="flex items-center justify-between mb-2">
              <div>
                <h2 class="text-sm font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
                  <i data-lucide="trending-up" class="w-4 h-4 text-blue-600 dark:text-blue-400"></i>
                  Volume de Entregas por Período
                </h2>
                <p class="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1 mt-0.5">
                  <span>Clique em uma coluna de mês para filtrar</span>
                  <span id="lblFiltroMesAtivo" class="hidden text-blue-600 dark:text-blue-400 font-bold">• Mês ativo</span>
                </p>
              </div>

              <button onclick="switchTab('historico')" class="text-xs text-blue-600 dark:text-blue-400 font-semibold hover:underline flex items-center gap-1 cursor-pointer">
                <span>Ver histórico detalhado</span>
                <i data-lucide="arrow-up-right" class="w-3.5 h-3.5"></i>
              </button>
            </div>

            <div class="relative flex-1 min-h-[260px] my-2 cursor-pointer">
              <canvas id="chartDashboardStackedBar"></canvas>
            </div>

            <div class="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
              <span>Períodos analisados: <strong id="lblPeriodosAnalisadosCount">0 meses</strong></span>
              <span>Média de entregas por mês: <strong id="lblMediaEntregasMes">0 documentos</strong></span>
            </div>
          </div>
        </div>

        <!-- 3 CARDS EXECUTIVOS EM BAIXO -->
        <div class="grid grid-cols-1 md:grid-cols-3 gap-5">
          <!-- Card 1: Excelência Docente -->
          <div class="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs flex flex-col justify-between">
            <div>
              <div class="flex items-center justify-between mb-3">
                <span class="text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                  <i data-lucide="award" class="w-4 h-4"></i>
                  100% Pontualidade
                </span>
                <span id="badgeDocentesPerfeitos" class="px-2 py-0.5 rounded-full text-xs font-mono font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">0 docentes</span>
              </div>
              <h3 class="text-base font-bold text-slate-800 dark:text-slate-200">Conformidade Total</h3>
              <p class="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                Docentes com todas as entregas realizadas rigorosamente dentro do prazo regulamentar.
              </p>
            </div>
            <div class="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
              <span class="text-slate-500">Taxa sobre o corpo docente:</span>
              <span id="lblTaxaConformidadeTotal" class="font-mono font-bold text-emerald-600 dark:text-emerald-400">0.0%</span>
            </div>
          </div>

          <!-- Card 2: Pendências -->
          <div class="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs flex flex-col justify-between">
            <div>
              <div class="flex items-center justify-between mb-3">
                <span class="text-xs font-bold text-rose-600 dark:text-rose-400 uppercase tracking-wider flex items-center gap-1.5">
                  <i data-lucide="alert-triangle" class="w-4 h-4"></i>
                  Atenção & Cobrança
                </span>
                <span id="badgeTotalPendenciasCard" class="px-2 py-0.5 rounded-full text-xs font-mono font-bold bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300">0 pendências</span>
              </div>
              <h3 class="text-base font-bold text-slate-800 dark:text-slate-200">Pendências Não Regularizadas</h3>
              <p id="lblDocentesPendentesDesc" class="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                Docentes possuem relatórios pendentes de envio pelo sistema E-Docs.
              </p>
            </div>
            <div class="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
              <button onclick="switchTab('registros')" class="text-rose-600 dark:text-rose-400 font-semibold hover:underline flex items-center gap-1 cursor-pointer">
                <span>Ver protocolos pendentes</span>
                <i data-lucide="arrow-up-right" class="w-3 h-3"></i>
              </button>
              <span id="lblProfessoresPendentesCount" class="font-mono text-slate-500 text-[11px]">0 professores</span>
            </div>
          </div>

          <!-- Card 3: Pontualidade Geral -->
          <div class="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs flex flex-col justify-between">
            <div>
              <div class="flex items-center justify-between mb-3">
                <span class="text-xs font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wider flex items-center gap-1.5">
                  <i data-lucide="clock" class="w-4 h-4"></i>
                  Eficácia Temporal
                </span>
                <span id="badgeEficaciaTemporal" class="px-2 py-0.5 rounded-full text-xs font-mono font-bold bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300">0.0%</span>
              </div>
              <h3 class="text-base font-bold text-slate-800 dark:text-slate-200">Pontualidade das Entregas</h3>
              <p id="lblEficaciaTemporalDesc" class="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                Proporção de documentos entregues rigorosamente no prazo regulamentar.
              </p>
            </div>
            <div class="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
              <span class="text-slate-500">Fora do prazo:</span>
              <span id="lblTotalForaPrazoDocCount" class="font-mono font-bold text-amber-600 dark:text-amber-400">0 documentos</span>
            </div>
          </div>
        </div>
      </div>

      <!-- VIEW 2: INDICADORES -->
      <div id="view-indicadores" class="space-y-6 hidden fade-in">
        <!-- 4 Cards Superiores -->
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div class="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs flex flex-col justify-between">
            <div class="flex items-center justify-between">
              <span class="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Evolução de Entregas</span>
              <div id="iconBoxVarEntregas" class="p-2 rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
                <i data-lucide="trending-up" class="w-4 h-4"></i>
              </div>
            </div>
            <div class="mt-3">
              <div class="flex items-baseline gap-2">
                <span id="lblVarEntregasVal" class="text-2xl font-extrabold font-mono text-emerald-600 dark:text-emerald-400">+0.0%</span>
                <span class="text-xs text-slate-500 dark:text-slate-400">vs período anterior</span>
              </div>
              <p id="lblVarEntregasPeriodo" class="text-xs text-slate-500 dark:text-slate-400 mt-1">Período base: --</p>
            </div>
          </div>

          <div class="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs flex flex-col justify-between">
            <div class="flex items-center justify-between">
              <span class="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Evolução da Pontualidade</span>
              <div id="iconBoxVarPrazo" class="p-2 rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400">
                <i data-lucide="trending-up" class="w-4 h-4"></i>
              </div>
            </div>
            <div class="mt-3">
              <div class="flex items-baseline gap-2">
                <span id="lblVarPrazoVal" class="text-2xl font-extrabold font-mono text-blue-600 dark:text-blue-400">+0.0%</span>
                <span class="text-xs text-slate-500 dark:text-slate-400">no prazo MoM</span>
              </div>
              <p id="lblTaxaAtualNoPrazo" class="text-xs text-slate-500 dark:text-slate-400 mt-1">Taxa atual: 0.0%</p>
            </div>
          </div>

          <div class="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs flex flex-col justify-between">
            <div class="flex items-center justify-between">
              <span class="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Docentes Sem Pendências</span>
              <div class="p-2 rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
                <i data-lucide="check-circle" class="w-4 h-4"></i>
              </div>
            </div>
            <div class="mt-3">
              <div id="lblDocentesSemPendenciaCount" class="text-2xl font-extrabold font-mono text-slate-900 dark:text-white">0 de 0</div>
              <p id="lblRegularidadePct" class="text-xs text-slate-500 dark:text-slate-400 mt-1">0% de regularidade</p>
            </div>
          </div>

          <div class="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs flex flex-col justify-between">
            <div class="flex items-center justify-between">
              <span class="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">E-Docs Protocolados</span>
              <div class="p-2 rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
                <i data-lucide="award" class="w-4 h-4"></i>
              </div>
            </div>
            <div class="mt-3">
              <div id="lblTotalEdocsEmitidos" class="text-2xl font-extrabold font-mono text-indigo-600 dark:text-indigo-400">0</div>
              <p class="text-xs text-slate-500 dark:text-slate-400 mt-1">Protocolos emitidos e validados</p>
            </div>
          </div>
        </div>

        <!-- Rosca + Tabela Docentes Entregas Gerais -->
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div class="bg-white dark:bg-slate-900 p-5 sm:p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs flex flex-col justify-between">
            <div>
              <div class="flex items-center justify-between mb-1">
                <h2 class="text-sm font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
                  <i data-lucide="pie-chart" class="w-4 h-4 text-blue-600 dark:text-blue-400"></i>
                  Percentual de Entregas
                </h2>
              </div>
              <p class="text-xs text-slate-500 dark:text-slate-400">Distribuição percentual do status de entregas</p>
            </div>

            <div class="relative flex-1 flex items-center justify-center min-h-[250px] my-2 cursor-pointer">
              <canvas id="chartIndicadoresDonut"></canvas>
              <div class="absolute inset-0 flex flex-col items-center justify-center pointer-events-none pb-2">
                <span id="lblIndicadoresCenterPct" class="text-3xl font-extrabold font-mono text-slate-900 dark:text-white">0%</span>
                <span class="text-[10px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">No Prazo</span>
              </div>
            </div>

            <!-- LEGENDA APRIMORADA -->
            <div class="space-y-2 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs">
              <div onclick="setStatusFilterDirect('NO_PRAZO')" class="p-2.5 rounded-xl border border-slate-200/70 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 flex items-center justify-between cursor-pointer">
                <div class="flex items-center gap-2.5">
                  <span class="w-3 h-3 rounded-full bg-emerald-500"></span>
                  <span class="font-semibold text-slate-800 dark:text-slate-200">No Prazo</span>
                </div>
                <div class="text-right">
                  <span id="legIndNoPrazoPct" class="font-mono font-extrabold text-sm text-emerald-600 dark:text-emerald-400 block leading-tight">0.0%</span>
                  <span id="legIndNoPrazoQtd" class="text-[11px] font-mono text-slate-500">0 docs</span>
                </div>
              </div>

              <div onclick="setStatusFilterDirect('FORA_DO_PRAZO')" class="p-2.5 rounded-xl border border-slate-200/70 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 flex items-center justify-between cursor-pointer">
                <div class="flex items-center gap-2.5">
                  <span class="w-3 h-3 rounded-full bg-amber-500"></span>
                  <span class="font-semibold text-slate-800 dark:text-slate-200">Fora do Prazo</span>
                </div>
                <div class="text-right">
                  <span id="legIndForaPrazoPct" class="font-mono font-extrabold text-sm text-amber-600 dark:text-amber-400 block leading-tight">0.0%</span>
                  <span id="legIndForaPrazoQtd" class="text-[11px] font-mono text-slate-500">0 docs</span>
                </div>
              </div>

              <div onclick="setStatusFilterDirect('PENDENTE')" class="p-2.5 rounded-xl border border-slate-200/70 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 flex items-center justify-between cursor-pointer">
                <div class="flex items-center gap-2.5">
                  <span class="w-3 h-3 rounded-full bg-rose-500"></span>
                  <span class="font-semibold text-slate-800 dark:text-slate-200">Pendente</span>
                </div>
                <div class="text-right">
                  <span id="legIndPendentePct" class="font-mono font-extrabold text-sm text-rose-600 dark:text-rose-400 block leading-tight">0.0%</span>
                  <span id="legIndPendenteQtd" class="text-[11px] font-mono text-slate-500">0 docs</span>
                </div>
              </div>
            </div>
          </div>

          <!-- Tabela Docentes Entregas Gerais -->
          <div class="lg:col-span-2 bg-white dark:bg-slate-900 p-5 sm:p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs flex flex-col justify-between">
            <div>
              <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                <div>
                  <h2 class="text-sm font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
                    <i data-lucide="users" class="w-4 h-4 text-blue-600 dark:text-blue-400"></i>
                    Docentes - Entregas Gerais
                  </h2>
                  <p class="text-xs text-slate-500 dark:text-slate-400">Acompanhamento nominal individual com barra visual de progresso e status</p>
                </div>

                <div class="relative">
                  <i data-lucide="search" class="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5"></i>
                  <input type="text" id="txtDocenteIndicadoresSearch" oninput="renderDocentesTable()" placeholder="Pesquisar docente..." class="pl-8 pr-3 py-1.5 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 text-slate-800 dark:text-slate-200 w-full sm:w-56" />
                </div>
              </div>

              <div class="overflow-x-auto max-h-[480px] overflow-y-auto border border-slate-100 dark:border-slate-800 rounded-xl">
                <table class="w-full text-left text-xs">
                  <thead class="sticky top-0 bg-slate-100/95 dark:bg-slate-800/95 backdrop-blur text-slate-600 dark:text-slate-300 font-semibold uppercase text-[10px] tracking-wider z-10">
                    <tr>
                      <th class="p-3.5 cursor-pointer hover:text-blue-600" onclick="toggleSortDocentes('nome')">Docente</th>
                      <th class="p-3.5 cursor-pointer hover:text-blue-600 w-64 sm:w-80" onclick="toggleSortDocentes('taxa')">% Entregas Gerais</th>
                      <th class="p-3.5 text-center cursor-pointer hover:text-blue-600 w-28" onclick="toggleSortDocentes('status')">Status</th>
                    </tr>
                  </thead>
                  <tbody id="tbodyDocentesIndicadores" class="divide-y divide-slate-100 dark:divide-slate-800">
                  </tbody>
                </table>
              </div>
            </div>

            <div class="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 pt-3 border-t border-slate-100 dark:border-slate-800">
              <span id="lblCountDocentesListados">Listando 0 de 0 docentes</span>
              <span class="font-mono">Ordem Alfabética Padrão</span>
            </div>
          </div>
        </div>
      </div>

      <!-- VIEW 3: HISTÓRICO -->
      <div id="view-historico" class="space-y-6 hidden fade-in">
        <!-- 4 Cards Históricos -->
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div class="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs flex flex-col justify-between">
            <div class="flex items-center justify-between">
              <span class="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Variação Histórica Geral</span>
              <div class="p-2 rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
                <i data-lucide="arrow-up-right" class="w-4 h-4"></i>
              </div>
            </div>
            <div class="mt-3">
              <div class="flex items-baseline gap-2">
                <span id="lblHistVarGeral" class="text-2xl font-extrabold font-mono text-emerald-600 dark:text-emerald-400">+0.0%</span>
                <span class="text-xs text-slate-500 dark:text-slate-400">em pontualidade</span>
              </div>
              <p class="text-xs text-slate-500 dark:text-slate-400 mt-1">Do 1º ao último período registrado</p>
            </div>
          </div>

          <div class="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs flex flex-col justify-between">
            <div class="flex items-center justify-between">
              <span class="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">Melhor Desempenho</span>
              <div class="p-2 rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
                <i data-lucide="award" class="w-4 h-4"></i>
              </div>
            </div>
            <div class="mt-3">
              <div id="lblHistMelhorMes" class="text-2xl font-extrabold text-slate-900 dark:text-white font-mono">--</div>
              <p id="lblHistMelhorTaxa" class="text-xs text-emerald-600 dark:text-emerald-400 font-semibold mt-1">0.0% entregue no prazo</p>
            </div>
          </div>

          <div class="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs flex flex-col justify-between">
            <div class="flex items-center justify-between">
              <span class="text-[11px] font-bold text-rose-600 dark:text-rose-400 uppercase tracking-wider">Pico de Pendências</span>
              <div class="p-2 rounded-xl bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400">
                <i data-lucide="alert-triangle" class="w-4 h-4"></i>
              </div>
            </div>
            <div class="mt-3">
              <div id="lblHistPiorMes" class="text-2xl font-extrabold text-slate-900 dark:text-white font-mono">--</div>
              <p id="lblHistPiorPendentes" class="text-xs text-rose-600 dark:text-rose-400 font-semibold mt-1">0 documentos pendentes</p>
            </div>
          </div>

          <div class="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs flex flex-col justify-between">
            <div class="flex items-center justify-between">
              <span class="text-[11px] font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wider">Média Mensal</span>
              <div class="p-2 rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400">
                <i data-lucide="activity" class="w-4 h-4"></i>
              </div>
            </div>
            <div class="mt-3">
              <div id="lblHistMediaDocs" class="text-2xl font-extrabold text-blue-600 dark:text-blue-400 font-mono">0 docs/mês</div>
              <p id="lblHistPeriodosCount" class="text-xs text-slate-500 dark:text-slate-400 mt-1">0 períodos computados</p>
            </div>
          </div>
        </div>

        <!-- Gráfico Linhas -->
        <div class="bg-white dark:bg-slate-900 p-5 sm:p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-4">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 class="text-sm font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
                <i data-lucide="trending-up" class="w-4 h-4 text-blue-600 dark:text-blue-400"></i>
                Gráfico Histórico
              </h2>
              <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Evolução temporal suave de entregas no prazo, entregas totais e pendências</p>
            </div>

            <div class="flex items-center bg-slate-100 dark:bg-slate-800 p-1 rounded-xl border border-slate-200 dark:border-slate-700">
              <button onclick="setMetricMode('volume')" id="btnMetricVolume" class="px-3 py-1.5 text-xs font-bold rounded-lg transition cursor-pointer bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-400 shadow-xs">
                Volume de Documentos
              </button>
              <button onclick="setMetricMode('taxa')" id="btnMetricTaxa" class="px-3 py-1.5 text-xs font-bold rounded-lg transition cursor-pointer text-slate-600 dark:text-slate-400 hover:text-slate-900">
                Taxas Percentuais (%)
              </button>
            </div>
          </div>

          <div class="h-[380px] relative cursor-pointer">
            <canvas id="chartHistoricoLinhas"></canvas>
          </div>
        </div>

        <!-- Gráfico Barras Comparativo -->
        <div class="bg-white dark:bg-slate-900 p-5 sm:p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-4">
          <div>
            <h2 class="text-sm font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
              <i data-lucide="bar-chart-3" class="w-4 h-4 text-blue-600 dark:text-blue-400"></i>
              Distribuição Mês / Ano
            </h2>
            <p class="text-xs text-slate-500 dark:text-slate-400">Comparativo direto do quantitativo no prazo, fora do prazo e pendente</p>
          </div>
          <div class="h-[280px] relative cursor-pointer">
            <canvas id="chartHistoricoBarras"></canvas>
          </div>
        </div>
      </div>

      <!-- VIEW 4: REGISTROS -->
      <div id="view-registros" class="space-y-6 hidden fade-in">
        <div class="bg-white dark:bg-slate-900 p-5 sm:p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-4">
          <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <h2 class="text-base font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
                <i data-lucide="clipboard-list" class="w-5 h-5 text-blue-600 dark:text-blue-400"></i>
                Controle de Registros E-Docs
              </h2>
              <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Tabela individual por docente, mês, ano, registro E-Docs e status</p>
            </div>

            <div class="flex flex-wrap items-center gap-2.5">
              <div class="relative flex-1 sm:w-64">
                <i data-lucide="search" class="w-4 h-4 text-slate-400 absolute left-3 top-2.5"></i>
                <input type="text" id="txtBuscaTabela" oninput="handleSearchTabela()" placeholder="Buscar por docente, E-Docs ou mês..." class="pl-9 pr-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 text-slate-800 dark:text-slate-200 w-full" />
              </div>

              <button onclick="exportToCSV()" class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-semibold border border-slate-200 dark:border-slate-700 transition cursor-pointer">
                <i data-lucide="download" class="w-3.5 h-3.5"></i>
                <span>Exportar CSV</span>
              </button>
            </div>
          </div>

          <!-- Ordenação e Filtros Rápidos -->
          <div class="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
            <span class="text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider text-[10px]">Ordenar por:</span>
            <div class="flex flex-wrap gap-1.5">
              <button onclick="handleSortField('docente')" id="btnSort-docente" class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-blue-600 text-white shadow-xs cursor-pointer">Docente</button>
              <button onclick="handleSortField('mes')" id="btnSort-mes" class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 cursor-pointer">Mês</button>
              <button onclick="handleSortField('ano')" id="btnSort-ano" class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 cursor-pointer">Ano</button>
              <button onclick="handleSortField('edocs')" id="btnSort-edocs" class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 cursor-pointer">E-Docs</button>
              <button onclick="handleSortField('status')" id="btnSort-status" class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 cursor-pointer">Status</button>
            </div>

            <div class="ml-auto flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-0.5 rounded-lg text-xs">
              <button onclick="setStatusFilterDirect('ALL')" id="btnQuick-ALL" class="px-2.5 py-1 rounded-md text-[11px] font-bold bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-400 shadow-xs cursor-pointer">Todos</button>
              <button onclick="setStatusFilterDirect('NO_PRAZO')" id="btnQuick-NO_PRAZO" class="px-2.5 py-1 rounded-md text-[11px] font-bold text-slate-500 hover:text-slate-800 cursor-pointer">No Prazo</button>
              <button onclick="setStatusFilterDirect('FORA_DO_PRAZO')" id="btnQuick-FORA_DO_PRAZO" class="px-2.5 py-1 rounded-md text-[11px] font-bold text-slate-500 hover:text-slate-800 cursor-pointer">Fora do Prazo</button>
              <button onclick="setStatusFilterDirect('PENDENTE')" id="btnQuick-PENDENTE" class="px-2.5 py-1 rounded-md text-[11px] font-bold text-slate-500 hover:text-slate-800 cursor-pointer">Pendentes</button>
            </div>
          </div>

          <div class="overflow-x-auto border border-slate-200/80 dark:border-slate-800 rounded-xl">
            <table class="w-full text-left text-xs">
              <thead class="bg-slate-100/90 dark:bg-slate-800/90 backdrop-blur text-slate-600 dark:text-slate-300 font-semibold uppercase text-[10px] tracking-wider sticky top-0 z-10">
                <tr>
                  <th class="p-3.5 cursor-pointer hover:text-blue-600" onclick="handleSortField('docente')">Docente</th>
                  <th class="p-3.5 cursor-pointer hover:text-blue-600 w-28" onclick="handleSortField('mes')">Mês</th>
                  <th class="p-3.5 cursor-pointer hover:text-blue-600 w-24" onclick="handleSortField('ano')">Ano</th>
                  <th class="p-3.5 cursor-pointer hover:text-blue-600 w-56" onclick="handleSortField('edocs')">Registro E-Docs</th>
                  <th class="p-3.5 text-center cursor-pointer hover:text-blue-600 w-36" onclick="handleSortField('status')">Status</th>
                </tr>
              </thead>
              <tbody id="tbodyRegistros" class="divide-y divide-slate-100 dark:divide-slate-800">
              </tbody>
            </table>
          </div>

          <!-- Paginação -->
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400 pt-2">
            <div id="lblPaginacaoContador">Exibindo registros</div>

            <div class="flex items-center gap-2 self-center sm:self-auto">
              <select id="selPageSize" onchange="handlePageSizeChange()" class="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-2 py-1 text-xs">
                <option value="15">15 por página</option>
                <option value="25" selected>25 por página</option>
                <option value="50">50 por página</option>
                <option value="100">100 por página</option>
              </select>

              <div class="flex items-center gap-1">
                <button id="btnPrevPage" onclick="handlePrevPage()" class="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-100 dark:hover:bg-slate-800 font-semibold cursor-pointer">Anterior</button>
                <span id="lblCurrentPageNumber" class="px-2 font-mono">1 / 1</span>
                <button id="btnNextPage" onclick="handleNextPage()" class="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-100 dark:hover:bg-slate-800 font-semibold cursor-pointer">Próxima</button>
              </div>
            </div>
          </div>
        </div>
      </div>

    </main>
  </div>

  <!-- SCRIPT INTEGRADO COM TODAS AS FUNÇÕES -->
  <script>
    let rawRecords = [];
    let filteredRecords = [];
    let statusFilter = 'ALL';
    let sortField = 'docente';
    let sortAsc = true;
    let currentPage = 1;
    let pageSize = 25;
    let metricMode = 'volume';
    let isSidebarCollapsed = false;
    let charts = {};

    const MONTH_ORDER = {
      'JANEIRO': 1, 'FEVEREIRO': 2, 'MARÇO': 3, 'MARCO': 3, 'ABRIL': 4,
      'MAIO': 5, 'JUNHO': 6, 'JULHO': 7, 'AGOSTO': 8, 'SETEMBRO': 9,
      'OUTUBRO': 10, 'NOVEMBRO': 11, 'DEZEMBRO': 12
    };

    window.addEventListener('DOMContentLoaded', () => {
      lucide.createIcons();
      initTheme();
      loadDashboardData();
    });

    function loadDashboardData() {
      const icon = document.getElementById('iconRefresh');
      const lbl = document.getElementById('lblRefreshBtn');
      if (icon) icon.classList.add('animate-spin');
      if (lbl) lbl.textContent = 'Atualizando...';

      if (typeof google !== 'undefined' && google.script && google.script.run) {
        google.script.run
          .withSuccessHandler(handleDataLoaded)
          .withFailureHandler(handleDataError)
          .getDashboardData();
      } else {
        const spreadsheetId = '15HF7yaipJwHvzy9Y5SbJAsBnfmsl_uDw9dtxQAIuHrg';
        const url = 'https://docs.google.com/spreadsheets/d/' + spreadsheetId + '/gviz/tq?tqx=out:csv&_t=' + Date.now();
        
        fetch(url)
          .then(res => res.text())
          .then(csv => {
            const parsed = parseClientCSV(csv);
            handleDataLoaded({ success: true, records: parsed });
          })
          .catch(err => {
            handleDataError(err);
          });
      }
    }

    function handleDataLoaded(res) {
      const icon = document.getElementById('iconRefresh');
      const lbl = document.getElementById('lblRefreshBtn');
      if (icon) icon.classList.remove('animate-spin');
      if (lbl) lbl.textContent = 'Atualizar dados';

      if (!res || !res.success || !res.records) {
        alert('Erro ao carregar os dados da planilha: ' + (res?.error || 'Formato inválido'));
        return;
      }

      rawRecords = res.records;
      document.getElementById('lblLastUpdated').textContent = new Date().toLocaleTimeString('pt-BR');
      document.getElementById('badgeSidebarCount').textContent = rawRecords.length;

      populateFilterOptions();
      applyFilters();
    }

    function handleDataError(err) {
      const icon = document.getElementById('iconRefresh');
      const lbl = document.getElementById('lblRefreshBtn');
      if (icon) icon.classList.remove('animate-spin');
      if (lbl) lbl.textContent = 'Atualizar dados';
      console.error('Erro de sincronização:', err);
    }

    function parseClientCSV(text) {
      const lines = text.split(/\\r?\\n/).filter(l => l.trim() !== '');
      if (lines.length < 2) return [];
      
      const records = [];
      for (let i = 1; i < lines.length; i++) {
        const parts = lines[i].split(',').map(p => p.replace(/^"|"$/g, '').trim());
        if (parts.length < 7) continue;
        
        const ano = parseInt(parts[0], 10);
        const mes = parts[1].toUpperCase();
        const docente = parts[2].toUpperCase();
        const edocs = parts[3] || '';
        const prazo = parts[4] === '1' ? 1 : 0;
        const entregue = parts[5] === '1' ? 1 : 0;
        const pendente = parts[6] === '1' ? 1 : 0;
        
        if (!ano || !mes || !docente) continue;

        records.push({
          id: ano + '-' + mes + '-' + docente + '-' + i,
          ano, mes, docente, edocs,
          entregueNoPrazo: prazo,
          entregue,
          pendentes: pendente,
          status: prazo === 1 ? 'NO_PRAZO' : (entregue === 1 ? 'FORA_DO_PRAZO' : 'PENDENTE')
        });
      }
      return records;
    }

    function populateFilterOptions() {
      const anos = [...new Set(rawRecords.map(r => r.ano))].sort((a, b) => b - a);
      const meses = [...new Set(rawRecords.map(r => r.mes))].sort((a, b) => (MONTH_ORDER[a] || 0) - (MONTH_ORDER[b] || 0));
      const docentes = [...new Set(rawRecords.map(r => r.docente))].sort();

      const selAno = document.getElementById('filter-ano');
      const selMes = document.getElementById('filter-mes');
      const selDocente = document.getElementById('filter-docente');

      selAno.innerHTML = '<option value="ALL">Todos os Anos</option>' + anos.map(a => '<option value="' + a + '">' + a + '</option>').join('');
      selMes.innerHTML = '<option value="ALL">Todos os Meses</option>' + meses.map(m => '<option value="' + m + '">' + m + '</option>').join('');
      selDocente.innerHTML = '<option value="ALL">Todos os Docentes (' + docentes.length + ')</option>' + docentes.map(d => '<option value="' + d + '">' + d + '</option>').join('');
    }

    function applyFilters() {
      const selAno = document.getElementById('filter-ano').value;
      const selMes = document.getElementById('filter-mes').value;
      const selDocente = document.getElementById('filter-docente').value;
      const selStatus = document.getElementById('filter-status').value;
      const search = (document.getElementById('txtBuscaTabela')?.value || '').toLowerCase();

      filteredRecords = rawRecords.filter(r => {
        if (selAno !== 'ALL' && String(r.ano) !== selAno) return false;
        if (selMes !== 'ALL' && r.mes !== selMes) return false;
        if (selDocente !== 'ALL' && r.docente !== selDocente) return false;
        
        if (selStatus === 'NO_PRAZO' && r.status !== 'NO_PRAZO') return false;
        if (selStatus === 'FORA_DO_PRAZO' && r.status !== 'FORA_DO_PRAZO') return false;
        if (selStatus === 'PENDENTE' && r.status !== 'PENDENTE') return false;
        if (selStatus === 'ENTREGUE_GERAL' && r.status === 'PENDENTE') return false;

        if (statusFilter !== 'ALL' && r.status !== statusFilter) return false;

        if (search && !r.docente.toLowerCase().includes(search) && !r.edocs.toLowerCase().includes(search) && !r.mes.toLowerCase().includes(search) && !String(r.ano).includes(search)) return false;

        return true;
      });

      const isFiltered = selAno !== 'ALL' || selMes !== 'ALL' || selDocente !== 'ALL' || selStatus !== 'ALL' || statusFilter !== 'ALL' || search !== '';
      const btnClear = document.getElementById('btn-clear-filters');
      if (btnClear) {
        if (isFiltered) {
          btnClear.className = 'w-full flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition duration-150 cursor-pointer bg-rose-50 text-rose-700 hover:bg-rose-100 dark:bg-rose-950/60 dark:text-rose-300 border border-rose-200 dark:border-rose-800/80 shadow-xs';
        } else {
          btnClear.className = 'w-full flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition duration-150 cursor-pointer bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-600 border border-slate-200/60 dark:border-slate-800';
        }
      }

      currentPage = 1;
      renderKPIs();
      renderCharts();
      renderDocentesTable();
      renderRegistrosTable();
      lucide.createIcons();
    }

    function setStatusFilterDirect(status) {
      statusFilter = status;
      ['ALL', 'NO_PRAZO', 'FORA_DO_PRAZO', 'PENDENTE'].forEach(s => {
        const btn = document.getElementById('btnQuick-' + s);
        if (btn) {
          if (status === s) {
            btn.className = 'px-2.5 py-1 rounded-md text-[11px] font-bold bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-400 shadow-xs cursor-pointer';
          } else {
            btn.className = 'px-2.5 py-1 rounded-md text-[11px] font-bold text-slate-500 hover:text-slate-800 cursor-pointer';
          }
        }
      });
      applyFilters();
    }

    function clearFilters() {
      document.getElementById('filter-ano').value = 'ALL';
      document.getElementById('filter-mes').value = 'ALL';
      document.getElementById('filter-docente').value = 'ALL';
      document.getElementById('filter-status').value = 'ALL';
      statusFilter = 'ALL';
      const search = document.getElementById('txtBuscaTabela');
      if (search) search.value = '';
      applyFilters();
    }

    function renderKPIs() {
      const total = filteredRecords.length;
      const docentesUnicos = new Set(filteredRecords.map(r => r.docente)).size;
      const prazo = filteredRecords.filter(r => r.status === 'NO_PRAZO').length;
      const foraPrazo = filteredRecords.filter(r => r.status === 'FORA_DO_PRAZO').length;
      const pendente = filteredRecords.filter(r => r.status === 'PENDENTE').length;
      const totalEntregues = prazo + foraPrazo;

      const pctPrazo = total > 0 ? ((prazo / total) * 100).toFixed(1) : '0.0';
      const pctFora = total > 0 ? ((foraPrazo / total) * 100).toFixed(1) : '0.0';
      const pctPendente = total > 0 ? ((pendente / total) * 100).toFixed(1) : '0.0';
      const pctEntregue = total > 0 ? ((totalEntregues / total) * 100).toFixed(1) : '0.0';
      const pontualidadeSobreEntregues = totalEntregues > 0 ? ((prazo / totalEntregues) * 100).toFixed(1) : '0.0';

      document.getElementById('kpiTotalDocentes').textContent = docentesUnicos;
      document.getElementById('kpiNoPrazoPct').textContent = pctPrazo + '%';
      document.getElementById('kpiEntreguePct').textContent = pctEntregue + '%';
      document.getElementById('kpiPendentePct').textContent = pctPendente + '%';

      // Dashboard View Elements
      document.getElementById('badgeTotalRegistrosDocs').textContent = total + ' docs';
      document.getElementById('lblCenterEntreguesPct').textContent = pctEntregue + '%';
      document.getElementById('lblBtnPrazoVal').textContent = prazo + ' (' + Math.round(pctPrazo) + '%)';
      document.getElementById('lblBtnForaVal').textContent = foraPrazo + ' (' + Math.round(pctFora) + '%)';
      document.getElementById('lblBtnPendenteVal').textContent = pendente + ' (' + Math.round(pctPendente) + '%)';

      // Resumos por docente
      const mapDocentes = {};
      filteredRecords.forEach(r => {
        if (!mapDocentes[r.docente]) mapDocentes[r.docente] = { total: 0, prazo: 0, foraPrazo: 0, pendente: 0 };
        mapDocentes[r.docente].total++;
        if (r.status === 'NO_PRAZO') mapDocentes[r.docente].prazo++;
        if (r.status === 'FORA_DO_PRAZO') mapDocentes[r.docente].foraPrazo++;
        if (r.status === 'PENDENTE') mapDocentes[r.docente].pendente++;
      });

      const docsArray = Object.keys(mapDocentes).map(d => ({ docente: d, ...mapDocentes[d] }));
      const docsPerfeitos = docsArray.filter(d => d.prazo === d.total && d.pendente === 0);
      const docsComPendencia = docsArray.filter(d => d.pendente > 0);

      document.getElementById('badgeDocentesPerfeitos').textContent = docsPerfeitos.length + ' docentes';
      document.getElementById('lblTaxaConformidadeTotal').textContent = (docentesUnicos > 0 ? ((docsPerfeitos.length / docentesUnicos) * 100).toFixed(1) : '0.0') + '%';
      
      document.getElementById('badgeTotalPendenciasCard').textContent = pendente + ' pendências';
      document.getElementById('lblDocentesPendentesDesc').textContent = docsComPendencia.length + ' docente(s) possuem relatórios pendentes de envio pelo sistema E-Docs.';
      document.getElementById('lblProfessoresPendentesCount').textContent = docsComPendencia.length + ' professores';

      document.getElementById('badgeEficaciaTemporal').textContent = pontualidadeSobreEntregues + '%';
      document.getElementById('lblEficaciaTemporalDesc').textContent = 'Das ' + totalEntregues + ' entregas efetuadas, ' + prazo + ' ocorreram rigorosamente no prazo.';
      document.getElementById('lblTotalForaPrazoDocCount').textContent = foraPrazo + ' documentos';

      // Indicadores View
      document.getElementById('lblIndicadoresCenterPct').textContent = Math.round(pctPrazo) + '%';
      document.getElementById('legIndNoPrazoPct').textContent = pctPrazo + '%';
      document.getElementById('legIndNoPrazoQtd').textContent = prazo + ' docs';
      document.getElementById('legIndForaPrazoPct').textContent = pctFora + '%';
      document.getElementById('legIndForaPrazoQtd').textContent = foraPrazo + ' docs';
      document.getElementById('legIndPendentePct').textContent = pctPendente + '%';
      document.getElementById('legIndPendenteQtd').textContent = pendente + ' docs';
      document.getElementById('lblDocentesSemPendenciaCount').textContent = (docsArray.length - docsComPendencia.length) + ' de ' + docsArray.length;
      document.getElementById('lblRegularidadePct').textContent = (docsArray.length > 0 ? (((docsArray.length - docsComPendencia.length) / docsArray.length) * 100).toFixed(1) : '0.0') + '% de regularidade';
      document.getElementById('lblTotalEdocsEmitidos').textContent = totalEntregues;
      document.getElementById('lblTaxaAtualNoPrazo').textContent = 'Taxa atual: ' + pctPrazo + '%';

      // Histórico
      document.getElementById('lblHistMediaDocs').textContent = (totalEntregues / Math.max(1, new Set(filteredRecords.map(r => r.mes + r.ano)).size)).toFixed(0) + ' docs/mês';
    }

    function switchTab(tabId) {
      ['dashboard', 'indicadores', 'historico', 'registros'].forEach(t => {
        const view = document.getElementById('view-' + t);
        if (view) view.classList.add('hidden');
        const btn = document.getElementById('tab-' + t);
        if (btn) {
          btn.className = 'tab-btn w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer text-slate-600 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-white dark:hover:bg-slate-800/70';
          const icon = btn.querySelector('i');
          if (icon) icon.className = 'w-4 h-4 shrink-0 text-slate-500 dark:text-slate-400';
        }
      });

      const activeView = document.getElementById('view-' + tabId);
      if (activeView) activeView.classList.remove('hidden');

      const activeBtn = document.getElementById('tab-' + tabId);
      if (activeBtn) {
        activeBtn.className = 'tab-btn w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer bg-blue-50 text-blue-700 dark:bg-blue-950/70 dark:text-blue-300 shadow-xs';
        const icon = activeBtn.querySelector('i');
        if (icon) icon.className = 'w-4 h-4 shrink-0 text-blue-600 dark:text-blue-400';
      }

      renderCharts();
      lucide.createIcons();
    }

    function toggleSidebar() {
      isSidebarCollapsed = !isSidebarCollapsed;
      const sidebar = document.getElementById('sidebar');
      const headerText = document.getElementById('sidebarHeader');
      const texts = document.querySelectorAll('.tab-text');
      const iconChevron = document.getElementById('iconSidebarChevron');

      if (isSidebarCollapsed) {
        sidebar.classList.remove('w-64');
        sidebar.classList.add('w-16');
        if (headerText) headerText.classList.add('hidden');
        texts.forEach(t => t.classList.add('hidden'));
        if (iconChevron) iconChevron.setAttribute('data-lucide', 'chevron-right');
      } else {
        sidebar.classList.remove('w-16');
        sidebar.classList.add('w-64');
        if (headerText) headerText.classList.remove('hidden');
        texts.forEach(t => t.classList.remove('hidden'));
        if (iconChevron) iconChevron.setAttribute('data-lucide', 'chevron-left');
      }
      lucide.createIcons();
    }

    function toggleTheme() {
      const html = document.documentElement;
      if (html.classList.contains('dark')) {
        html.classList.remove('dark');
        localStorage.setItem('theme', 'clean');
      } else {
        html.classList.add('dark');
        localStorage.setItem('theme', 'dark');
      }
      renderCharts();
    }

    function initTheme() {
      if (localStorage.getItem('theme') === 'dark' || (!('theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
    }

    function setMetricMode(mode) {
      metricMode = mode;
      const btnVol = document.getElementById('btnMetricVolume');
      const btnTax = document.getElementById('btnMetricTaxa');
      if (mode === 'volume') {
        btnVol.className = 'px-3 py-1.5 text-xs font-bold rounded-lg transition cursor-pointer bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-400 shadow-xs';
        btnTax.className = 'px-3 py-1.5 text-xs font-bold rounded-lg transition cursor-pointer text-slate-600 dark:text-slate-400 hover:text-slate-900';
      } else {
        btnTax.className = 'px-3 py-1.5 text-xs font-bold rounded-lg transition cursor-pointer bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-400 shadow-xs';
        btnVol.className = 'px-3 py-1.5 text-xs font-bold rounded-lg transition cursor-pointer text-slate-600 dark:text-slate-400 hover:text-slate-900';
      }
      renderCharts();
    }

    function renderCharts() {
      const isDark = document.documentElement.classList.contains('dark');
      const textColor = isDark ? '#94a3b8' : '#475569';
      const gridColor = isDark ? 'rgba(51, 65, 85, 0.4)' : 'rgba(226, 232, 240, 0.7)';

      const prazo = filteredRecords.filter(r => r.status === 'NO_PRAZO').length;
      const foraPrazo = filteredRecords.filter(r => r.status === 'FORA_DO_PRAZO').length;
      const pendente = filteredRecords.filter(r => r.status === 'PENDENTE').length;

      // 1. Donut Dashboard
      const ctxDonut = document.getElementById('chartDashboardDonut');
      if (ctxDonut) {
        if (charts.dashDonut) charts.dashDonut.destroy();
        charts.dashDonut = new Chart(ctxDonut, {
          type: 'doughnut',
          data: {
            labels: ['Entregue no Prazo', 'Entregue Fora do Prazo', 'Pendente'],
            datasets: [{
              data: [prazo, foraPrazo, pendente],
              backgroundColor: ['#10b981', '#f59e0b', '#ef4444'],
              hoverBackgroundColor: ['#059669', '#d97706', '#dc2626'],
              borderWidth: 2,
              borderColor: isDark ? '#0f172a' : '#ffffff',
              borderRadius: 4
            }]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: '72%',
            plugins: { legend: { display: false } },
            onClick: (e, el) => {
              if (el && el.length > 0) {
                const map = ['NO_PRAZO', 'FORA_DO_PRAZO', 'PENDENTE'];
                setStatusFilterDirect(map[el[0].index]);
              }
            }
          }
        });
      }

      // Agrupamento por meses
      const mesesMap = {};
      filteredRecords.forEach(r => {
        const key = r.mes + '/' + String(r.ano).slice(-2);
        if (!mesesMap[key]) mesesMap[key] = { label: key, mes: r.mes, ano: r.ano, prazo: 0, foraPrazo: 0, pendente: 0, sortKey: (r.ano * 100) + (MONTH_ORDER[r.mes] || 0) };
        if (r.status === 'NO_PRAZO') mesesMap[key].prazo++;
        if (r.status === 'FORA_DO_PRAZO') mesesMap[key].foraPrazo++;
        if (r.status === 'PENDENTE') mesesMap[key].pendente++;
      });

      const sortedMonths = Object.values(mesesMap).sort((a, b) => a.sortKey - b.sortKey);
      const labels = sortedMonths.map(m => m.label);

      document.getElementById('lblPeriodosAnalisadosCount').textContent = sortedMonths.length + ' meses';
      document.getElementById('lblMediaEntregasMes').textContent = (filteredRecords.filter(r => r.status !== 'PENDENTE').length / Math.max(1, sortedMonths.length)).toFixed(0) + ' documentos';

      // 2. Stacked Bar no Dashboard
      const ctxStacked = document.getElementById('chartDashboardStackedBar');
      if (ctxStacked) {
        if (charts.stackedBar) charts.stackedBar.destroy();
        charts.stackedBar = new Chart(ctxStacked, {
          type: 'bar',
          data: {
            labels: labels,
            datasets: [
              { label: 'No Prazo', data: sortedMonths.map(m => m.prazo), backgroundColor: '#10b981', borderRadius: 4, stack: 'st' },
              { label: 'Fora do Prazo', data: sortedMonths.map(m => m.foraPrazo), backgroundColor: '#f59e0b', borderRadius: 4, stack: 'st' },
              { label: 'Pendente', data: sortedMonths.map(m => m.pendente), backgroundColor: '#ef4444', borderRadius: 4, stack: 'st' }
            ]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
              x: { grid: { display: false }, ticks: { color: textColor, font: { family: "'Plus Jakarta Sans', sans-serif", size: 11 } } },
              y: { stacked: true, grid: { color: gridColor }, ticks: { color: textColor, font: { family: "'JetBrains Mono', monospace", size: 11 } } }
            },
            plugins: {
              legend: { position: 'top', align: 'end', labels: { color: textColor, font: { size: 11 } } }
            }
          }
        });
      }

      // 3. Donut Indicadores
      const ctxIndDonut = document.getElementById('chartIndicadoresDonut');
      if (ctxIndDonut) {
        if (charts.indDonut) charts.indDonut.destroy();
        charts.indDonut = new Chart(ctxIndDonut, {
          type: 'doughnut',
          data: {
            labels: ['No Prazo', 'Fora do Prazo', 'Pendente'],
            datasets: [{
              data: [prazo, foraPrazo, pendente],
              backgroundColor: ['#10b981', '#f59e0b', '#ef4444'],
              borderWidth: 2,
              borderColor: isDark ? '#0f172a' : '#ffffff',
              borderRadius: 4
            }]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: '72%',
            plugins: { legend: { display: false } }
          }
        });
      }

      // 4. Linhas Históricas
      const ctxLinhas = document.getElementById('chartHistoricoLinhas');
      if (ctxLinhas) {
        if (charts.histLinhas) charts.histLinhas.destroy();
        
        const datasets = metricMode === 'volume' ? [
          { label: 'No Prazo', data: sortedMonths.map(m => m.prazo), borderColor: '#10b981', backgroundColor: 'rgba(16, 185, 129, 0.12)', fill: true, tension: 0.4, borderWidth: 3 },
          { label: 'Entregues Totais', data: sortedMonths.map(m => m.prazo + m.foraPrazo), borderColor: '#3b82f6', borderDash: [6, 4], tension: 0.4, borderWidth: 2.5 },
          { label: 'Pendentes', data: sortedMonths.map(m => m.pendente), borderColor: '#ef4444', backgroundColor: 'rgba(239, 68, 68, 0.08)', fill: true, tension: 0.4, borderWidth: 2 }
        ] : [
          { label: '% No Prazo', data: sortedMonths.map(m => { const t = m.prazo + m.foraPrazo + m.pendente; return t > 0 ? Number(((m.prazo / t) * 100).toFixed(1)) : 0; }), borderColor: '#10b981', backgroundColor: 'rgba(16, 185, 129, 0.15)', fill: true, tension: 0.4, borderWidth: 3 },
          { label: '% Entregas Gerais', data: sortedMonths.map(m => { const t = m.prazo + m.foraPrazo + m.pendente; return t > 0 ? Number((((m.prazo + m.foraPrazo) / t) * 100).toFixed(1)) : 0; }), borderColor: '#3b82f6', borderDash: [5, 5], tension: 0.4, borderWidth: 2.5 },
          { label: '% Pendência', data: sortedMonths.map(m => { const t = m.prazo + m.foraPrazo + m.pendente; return t > 0 ? Number(((m.pendente / t) * 100).toFixed(1)) : 0; }), borderColor: '#ef4444', backgroundColor: 'rgba(239, 68, 68, 0.08)', fill: true, tension: 0.4, borderWidth: 2 }
        ];

        charts.histLinhas = new Chart(ctxLinhas, {
          type: 'line',
          data: { labels: labels, datasets: datasets },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
              x: { grid: { color: gridColor }, ticks: { color: textColor, font: { size: 11 } } },
              y: { grid: { color: gridColor }, ticks: { color: textColor, font: { size: 11 } }, min: 0, max: metricMode === 'taxa' ? 100 : undefined }
            },
            plugins: {
              legend: { position: 'top', align: 'end', labels: { color: textColor, font: { size: 11, weight: '600' } } }
            }
          }
        });
      }

      // 5. Barras Histórico
      const ctxBarras = document.getElementById('chartHistoricoBarras');
      if (ctxBarras) {
        if (charts.histBarras) charts.histBarras.destroy();
        charts.histBarras = new Chart(ctxBarras, {
          type: 'bar',
          data: {
            labels: labels,
            datasets: [
              { label: 'No Prazo', data: sortedMonths.map(m => m.prazo), backgroundColor: '#10b981', borderRadius: 4 },
              { label: 'Fora do Prazo', data: sortedMonths.map(m => m.foraPrazo), backgroundColor: '#f59e0b', borderRadius: 4 },
              { label: 'Pendente', data: sortedMonths.map(m => m.pendente), backgroundColor: '#ef4444', borderRadius: 4 }
            ]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
              x: { grid: { display: false }, ticks: { color: textColor, font: { size: 11 } } },
              y: { grid: { color: gridColor }, ticks: { color: textColor, font: { size: 11 } } }
            },
            plugins: {
              legend: { position: 'top', align: 'end', labels: { color: textColor, font: { size: 11 } } }
            }
          }
        });
      }
    }

    let sortDocenteField = 'nome';
    let sortDocenteAsc = true;

    function toggleSortDocentes(field) {
      if (sortDocenteField === field) sortDocenteAsc = !sortDocenteAsc;
      else { sortDocenteField = field; sortDocenteAsc = field === 'nome'; }
      renderDocentesTable();
    }

    function renderDocentesTable() {
      const search = (document.getElementById('txtDocenteIndicadoresSearch')?.value || '').toLowerCase();
      const map = {};
      filteredRecords.forEach(r => {
        if (!map[r.docente]) map[r.docente] = { total: 0, prazo: 0, foraPrazo: 0, pendente: 0 };
        map[r.docente].total++;
        if (r.status === 'NO_PRAZO') map[r.docente].prazo++;
        if (r.status === 'FORA_DO_PRAZO') map[r.docente].foraPrazo++;
        if (r.status === 'PENDENTE') map[r.docente].pendente++;
      });

      let list = Object.keys(map).map(d => {
        const ent = map[d].prazo + map[d].foraPrazo;
        const taxa = map[d].total > 0 ? (ent / map[d].total) * 100 : 0;
        let status = 'CRITICO';
        if (taxa === 100 && map[d].pendente === 0) status = 'EXCELENTE';
        else if (taxa >= 80) status = 'BOM';
        else if (taxa >= 50) status = 'ATENCAO';
        return { docente: d, ...map[d], entreguesTotal: ent, taxa, statusGeral: status };
      });

      if (search) list = list.filter(d => d.docente.toLowerCase().includes(search));

      list.sort((a, b) => {
        let res = 0;
        if (sortDocenteField === 'nome') res = a.docente.localeCompare(b.docente);
        else if (sortDocenteField === 'taxa') res = a.taxa - b.taxa;
        else if (sortDocenteField === 'status') res = a.statusGeral.localeCompare(b.statusGeral);
        return sortDocenteAsc ? res : -res;
      });

      const tbody = document.getElementById('tbodyDocentesIndicadores');
      if (!tbody) return;

      tbody.innerHTML = list.map(d => {
        const barColor = d.taxa === 100 ? 'bg-emerald-500' : d.taxa >= 80 ? 'bg-blue-600' : d.taxa >= 50 ? 'bg-amber-500' : 'bg-rose-500';
        const badgeColor = d.statusGeral === 'EXCELENTE' ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300' :
          d.statusGeral === 'BOM' ? 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300' :
          d.statusGeral === 'ATENCAO' ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300' : 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300';

        return \`
          <tr class="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
            <td class="p-3.5 font-semibold text-slate-800 dark:text-slate-200">
              <div class="truncate max-w-[220px] sm:max-w-xs" title="\${d.docente}">\${d.docente}</div>
            </td>
            <td class="p-3.5">
              <div class="space-y-1.5">
                <div class="flex items-center justify-between text-[11px]">
                  <span class="text-slate-500 dark:text-slate-400">\${d.entreguesTotal} de \${d.total} entregas realizadas</span>
                  <span class="font-mono font-bold text-slate-800 dark:text-slate-100 text-xs">\${d.taxa.toFixed(0)}%</span>
                </div>
                <div class="w-full h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div class="h-full rounded-full transition-all \${barColor}" style="width: \${d.taxa}%"></div>
                </div>
              </div>
            </td>
            <td class="p-3.5 text-center">
              <span class="inline-flex items-center px-2.5 py-1 rounded-md text-[10px] font-bold \${badgeColor}">\${d.statusGeral}</span>
            </td>
          </tr>
        \`;
      }).join('');

      document.getElementById('lblCountDocentesListados').textContent = 'Listando ' + list.length + ' de ' + Object.keys(map).length + ' docentes';
    }

    function handleSortField(field) {
      if (sortField === field) sortAsc = !sortAsc;
      else { sortField = field; sortAsc = field === 'docente' || field === 'mes'; }
      
      ['docente', 'mes', 'ano', 'edocs', 'status'].forEach(f => {
        const btn = document.getElementById('btnSort-' + f);
        if (btn) {
          if (f === field) btn.className = 'inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-blue-600 text-white shadow-xs cursor-pointer';
          else btn.className = 'inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 cursor-pointer';
        }
      });
      currentPage = 1;
      renderRegistrosTable();
    }

    function handleSearchTabela() {
      applyFilters();
    }

    function handlePageSizeChange() {
      pageSize = Number(document.getElementById('selPageSize').value);
      currentPage = 1;
      renderRegistrosTable();
    }

    function handlePrevPage() {
      if (currentPage > 1) { currentPage--; renderRegistrosTable(); }
    }

    function handleNextPage() {
      const totalPages = Math.ceil(filteredRecords.length / pageSize) || 1;
      if (currentPage < totalPages) { currentPage++; renderRegistrosTable(); }
    }

    function copyEdocs(text) {
      navigator.clipboard.writeText(text);
      alert('Protocolo E-Docs copiado: ' + text);
    }

    function exportToCSV() {
      if (filteredRecords.length === 0) return;
      const headers = ['ANO', 'MES', 'DOCENTE', 'E-DOCS', 'STATUS'];
      const rows = filteredRecords.map(r => [r.ano, '"' + r.mes + '"', '"' + r.docente + '"', '"' + r.edocs + '"', '"' + r.status + '"']);
      const csv = 'data:text/csv;charset=utf-8,\\uFEFF' + [headers.join(','), ...rows.map(e => e.join(','))].join('\\n');
      const link = document.createElement('a');
      link.setAttribute('href', encodeURI(csv));
      link.setAttribute('download', 'Controle_Registros_EDocs_' + new Date().toISOString().slice(0, 10) + '.csv');
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }

    function renderRegistrosTable() {
      const sorted = [...filteredRecords].sort((a, b) => {
        let res = 0;
        if (sortField === 'docente') res = a.docente.localeCompare(b.docente);
        else if (sortField === 'mes') res = (MONTH_ORDER[a.mes] || 99) - (MONTH_ORDER[b.mes] || 99);
        else if (sortField === 'ano') res = a.ano - b.ano;
        else if (sortField === 'edocs') res = a.edocs.localeCompare(b.edocs);
        else if (sortField === 'status') res = a.status.localeCompare(b.status);
        return sortAsc ? res : -res;
      });

      const totalPages = Math.ceil(sorted.length / pageSize) || 1;
      const start = (currentPage - 1) * pageSize;
      const paged = sorted.slice(start, start + pageSize);

      const tbody = document.getElementById('tbodyRegistros');
      if (!tbody) return;

      tbody.innerHTML = paged.map(r => \`
        <tr class="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
          <td class="p-3.5 font-semibold text-slate-800 dark:text-slate-200">\${r.docente}</td>
          <td class="p-3.5 text-slate-600 dark:text-slate-400 font-medium">\${r.mes}</td>
          <td class="p-3.5 font-mono text-slate-600 dark:text-slate-400">\${r.ano}</td>
          <td class="p-3.5">
            \${r.edocs ? \`
              <div class="flex items-center gap-1.5">
                <span class="font-mono font-bold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/60 px-2 py-0.5 rounded border border-blue-200 dark:border-blue-800 text-[11px]">\${r.edocs}</span>
                <button onclick="copyEdocs('\${r.edocs}')" title="Copiar protocolo" class="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded text-slate-400 hover:text-slate-600 cursor-pointer">
                  <i data-lucide="copy" class="w-3.5 h-3.5"></i>
                </button>
              </div>
            \` : '<span class="text-slate-400 text-xs italic">Não protocolado</span>'}
          </td>
          <td class="p-3.5 text-center">
            <span class="inline-flex items-center px-2.5 py-1 rounded-md text-[10px] font-bold \${
              r.status === 'NO_PRAZO' ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800' :
              r.status === 'FORA_DO_PRAZO' ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 border border-amber-200 dark:border-amber-800' :
              'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300 border border-rose-200 dark:border-rose-800'
            }">
              \${r.status === 'NO_PRAZO' ? 'NO PRAZO' : r.status === 'FORA_DO_PRAZO' ? 'FORA DO PRAZO' : 'PENDENTE'}
            </span>
          </td>
        </tr>
      \`).join('');

      document.getElementById('lblPaginacaoContador').textContent = 'Exibindo ' + (sorted.length > 0 ? start + 1 : 0) + ' a ' + Math.min(start + pageSize, sorted.length) + ' de ' + sorted.length + ' registros';
      document.getElementById('lblCurrentPageNumber').textContent = currentPage + ' / ' + totalPages;
      document.getElementById('btnPrevPage').disabled = currentPage === 1;
      document.getElementById('btnNextPage').disabled = currentPage === totalPages;

      lucide.createIcons();
    }
  </script>
</body>
</html>
`;
