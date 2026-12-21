import React, { useState } from 'react';
import {
  Code2,
  FileCode,
  Globe,
  Copy,
  Check,
  Download,
  ExternalLink,
  ShieldCheck,
  Layers,
  Sparkles,
  HelpCircle,
  Play
} from 'lucide-react';
import { APPS_SCRIPT_CODE_GS, APPS_SCRIPT_INDEX_HTML } from '../services/appsScriptCode';

export const AppsScriptGuideView: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'code_gs' | 'index_html' | 'instrucoes_gas' | 'google_sites'>('code_gs');
  const [copiedCodeGs, setCopiedCodeGs] = useState(false);
  const [copiedIndexHtml, setCopiedIndexHtml] = useState(false);

  const copyCode = (text: string, type: 'gs' | 'html') => {
    navigator.clipboard.writeText(text);
    if (type === 'gs') {
      setCopiedCodeGs(true);
      setTimeout(() => setCopiedCodeGs(false), 2000);
    } else {
      setCopiedIndexHtml(true);
      setTimeout(() => setCopiedIndexHtml(false), 2000);
    }
  };

  const downloadFile = (content: string, filename: string) => {
    const element = document.createElement('a');
    const file = new Blob([content], { type: 'text/plain;charset=utf-8' });
    element.href = URL.createObjectURL(file);
    element.download = filename;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  return (
    <div className="space-y-6">
      
      {/* BANNER DE ENTREGÁVEIS */}
      <div className="bg-gradient-to-r from-blue-700 via-indigo-700 to-sky-700 rounded-2xl p-6 text-white shadow-md">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white/15 text-white text-xs font-bold backdrop-blur">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>Pacote Completo de Implantação</span>
            </div>
            <h2 className="text-xl font-bold tracking-tight">
              Google Apps Script & Google Sites Delivery
            </h2>
            <p className="text-xs text-blue-100 max-w-2xl leading-relaxed">
              Todos os arquivos necessários para implantar este dashboard no seu ambiente corporativo da FAMES / Google Workspace com sincronização em tempo real e atualização anti-cache.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => copyCode(APPS_SCRIPT_CODE_GS, 'gs')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white text-blue-800 text-xs font-bold hover:bg-blue-50 transition cursor-pointer shadow-sm"
            >
              {copiedCodeGs ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedCodeGs ? 'Code.gs Copiado!' : 'Copiar Code.gs'}</span>
            </button>

            <button
              onClick={() => copyCode(APPS_SCRIPT_INDEX_HTML, 'html')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-900/60 hover:bg-blue-900 text-white text-xs font-bold border border-white/20 transition cursor-pointer"
            >
              {copiedIndexHtml ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedIndexHtml ? 'Index.html Copiado!' : 'Copiar Index.html'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* NAVEGAÇÃO ENTRE OS ENTREGÁVEIS */}
      <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-2 overflow-x-auto">
        <button
          onClick={() => setActiveTab('code_gs')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer whitespace-nowrap ${
            activeTab === 'code_gs'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <Code2 className="w-4 h-4" />
          <span>1. Arquivo Code.gs</span>
        </button>

        <button
          onClick={() => setActiveTab('index_html')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer whitespace-nowrap ${
            activeTab === 'index_html'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <FileCode className="w-4 h-4" />
          <span>2. Arquivo Index.html (HTML + CSS + JS)</span>
        </button>

        <button
          onClick={() => setActiveTab('instrucoes_gas')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer whitespace-nowrap ${
            activeTab === 'instrucoes_gas'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <Play className="w-4 h-4" />
          <span>3. Passo a Passo Google Apps Script</span>
        </button>

        <button
          onClick={() => setActiveTab('google_sites')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer whitespace-nowrap ${
            activeTab === 'google_sites'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <Globe className="w-4 h-4" />
          <span>4. Incorporação no Google Sites</span>
        </button>
      </div>

      {/* ABA 1: CODE.GS */}
      {activeTab === 'code_gs' && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200 font-mono">Code.gs</h3>
              <p className="text-xs text-slate-500">
                Código servidor Google Apps Script que lê a planilha <span className="font-mono text-blue-600 font-bold">15HF7yaipJwHvzy9Y5SbJAsBnfmsl_uDw9dtxQAIuHrg</span> e serve a aplicação.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => downloadFile(APPS_SCRIPT_CODE_GS, 'Code.gs')}
                className="p-2 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-semibold flex items-center gap-1 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Baixar</span>
              </button>
              <button
                onClick={() => copyCode(APPS_SCRIPT_CODE_GS, 'gs')}
                className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center gap-1 cursor-pointer"
              >
                {copiedCodeGs ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedCodeGs ? 'Copiado' : 'Copiar Código'}</span>
              </button>
            </div>
          </div>

          <pre className="bg-slate-950 text-slate-100 p-4 rounded-xl font-mono text-xs overflow-x-auto max-h-[550px] leading-relaxed border border-slate-800">
            <code>{APPS_SCRIPT_CODE_GS}</code>
          </pre>
        </div>
      )}

      {/* ABA 2: INDEX.HTML */}
      {activeTab === 'index_html' && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200 font-mono">Index.html</h3>
              <p className="text-xs text-slate-500">
                Front-end completo com Tailwind CSS, Chart.js, Lucide Icons, Clean/Dark mode e todos os módulos.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => downloadFile(APPS_SCRIPT_INDEX_HTML, 'Index.html')}
                className="p-2 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-semibold flex items-center gap-1 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Baixar</span>
              </button>
              <button
                onClick={() => copyCode(APPS_SCRIPT_INDEX_HTML, 'html')}
                className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center gap-1 cursor-pointer"
              >
                {copiedIndexHtml ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedIndexHtml ? 'Copiado' : 'Copiar HTML'}</span>
              </button>
            </div>
          </div>

          <pre className="bg-slate-950 text-slate-100 p-4 rounded-xl font-mono text-xs overflow-x-auto max-h-[550px] leading-relaxed border border-slate-800">
            <code>{APPS_SCRIPT_INDEX_HTML}</code>
          </pre>
        </div>
      )}

      {/* ABA 3: PASSO A PASSO NO GOOGLE APPS SCRIPT */}
      {activeTab === 'instrucoes_gas' && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-6 space-y-6">
          <div>
            <h3 className="text-base font-bold text-slate-800 dark:text-slate-200">
              Guia Passo a Passo: Implantação no Google Apps Script
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Siga os passos abaixo para publicar o Dashboard na sua conta do Google Workspace / FAMES
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            {/* PASSO 1 */}
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2">
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-xs">1</span>
                <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200">Abrir o Editor de Scripts</h4>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Abra a planilha no Google Sheets, clique no menu superior em <strong>Extensões</strong> &gt; <strong>Apps Script</strong>. Ou acesse diretamente <a href="https://script.google.com" target="_blank" rel="noreferrer" className="text-blue-600 underline">script.google.com</a>.
              </p>
            </div>

            {/* PASSO 2 */}
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2">
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-xs">2</span>
                <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200">Colar o Arquivo Code.gs</h4>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                No arquivo padrão <code>Code.gs</code>, apague o conteúdo existente e cole o código da aba <strong>1. Arquivo Code.gs</strong>. Salve pressionando <code>Ctrl + S</code>.
              </p>
            </div>

            {/* PASSO 3 */}
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2">
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-xs">3</span>
                <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200">Criar o Arquivo Index.html</h4>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                No menu lateral esquerdo do Apps Script, clique no ícone <strong>+ (Adicionar arquivo)</strong>, selecione <strong>HTML</strong> e nomeie exatamente como <code>Index</code>. Cole o conteúdo da aba <strong>2. Index.html</strong> e salve.
              </p>
            </div>

            {/* PASSO 4 */}
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2">
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-xs">4</span>
                <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200">Implantar como Aplicativo da Web</h4>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Clique no botão azul <strong>Implantar</strong> &gt; <strong>Nova implantação</strong>. Escolha o tipo <strong>Aplicativo da Web</strong>. Em "Quem pode acessar", selecione <strong>Qualquer pessoa</strong> (ou "Qualquer pessoa no seu domínio"). Clique em <strong>Implantar</strong> e copie o URL gerado.
              </p>
            </div>

          </div>
        </div>
      )}

      {/* ABA 4: INCORPORAÇÃO NO GOOGLE SITES */}
      {activeTab === 'google_sites' && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-6 space-y-6">
          <div>
            <h3 className="text-base font-bold text-slate-800 dark:text-slate-200">
              Como Incorporar no Google Sites
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              O dashboard foi construído com a diretiva <code>ALLOWALL</code> para funcionar sem erros de bloqueio de frame.
            </p>
          </div>

          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 text-xs space-y-2 text-slate-700 dark:text-slate-300">
              <h4 className="font-bold text-blue-900 dark:text-blue-300 flex items-center gap-2">
                <Globe className="w-4 h-4 text-blue-600" />
                Opção A: Incorporar por URL Direto (Mais Rápido)
              </h4>
              <ol className="list-decimal list-inside space-y-1 pl-1">
                <li>No seu <strong>Google Sites</strong>, abra a página desejada no modo de edição.</li>
                <li>No painel direito <strong>Inserir</strong>, clique no botão <strong>Incorporar</strong> (&lt;&gt;).</li>
                <li>Selecione a aba <strong>Por URL</strong>.</li>
                <li>Cole o URL do seu Web App publicado do Apps Script (terminado em <code>/exec</code>).</li>
                <li>Selecione <strong>Página inteira</strong> e clique em <strong>Inserir</strong>.</li>
                <li>Ajuste a largura e altura do bloco na página conforme preferir.</li>
              </ol>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs space-y-2 text-slate-700 dark:text-slate-300">
              <h4 className="font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <Code2 className="w-4 h-4 text-slate-600 dark:text-slate-400" />
                Opção B: Incorporar com Código HTML &lt;iframe&gt;
              </h4>
              <p className="leading-relaxed">
                Você também pode usar a aba <strong>Incorporar código</strong> no Google Sites com o seguinte código responsivo:
              </p>
              <pre className="bg-slate-950 text-slate-100 p-3 rounded-lg font-mono text-[11px] overflow-x-auto border border-slate-800">
                <code>{`<iframe 
  src="SEU_URL_DO_APPS_SCRIPT_AQUI/exec" 
  width="100%" 
  height="900px" 
  frameborder="0" 
  style="border: none; border-radius: 12px; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);" 
  allowfullscreen>
</iframe>`}</code>
              </pre>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
