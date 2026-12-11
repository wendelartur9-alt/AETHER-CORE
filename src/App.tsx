import { useEffect, useState, type FormEvent } from "react";
import {
  Activity, Aperture, Atom, Bell, ChevronDown, Clock3, Code2, Command, Cpu, Download,
  Database, Eye, FileCode2, Gauge, LockKeyhole, Menu, Network, Orbit, Play,
  Radio, Settings, ShieldCheck, Terminal, Workflow, X, Zap
} from "lucide-react";

type ModuleKey = "CORE" | "FLOW" | "CODE" | "PYTHON" | "ANALYTICS" | "SYSTEM";
type BeforeInstallPromptEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }> };

const modules: { key: ModuleKey; label: string; icon: typeof Atom }[] = [
  { key: "CORE", label: "Núcleo central", icon: Atom },
  { key: "FLOW", label: "Automações", icon: Workflow },
  { key: "CODE", label: "Desenvolvimento", icon: Code2 },
  { key: "PYTHON", label: "Python", icon: Terminal },
  { key: "ANALYTICS", label: "Análise de dados", icon: Activity },
  { key: "SYSTEM", label: "Sistema", icon: Settings }
];

function Metric({ label, value, unit, tone = "cyan" }: { label: string; value: string; unit?: string; tone?: string }) {
  return <div className="metric"><span>{label}</span><strong className={tone}>{value}<small>{unit}</small></strong></div>;
}

function CoreDateTime() {
  const [clock, setClock] = useState(() => new Date());
  useEffect(() => {
    const timer = window.setInterval(() => setClock(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);
  const dateLabel = new Intl.DateTimeFormat("pt-BR", {
    weekday: "long", day: "2-digit", month: "long", year: "numeric"
  }).format(clock);
  return (
    <div className="core-datetime" role="group" aria-label="Data e horário local">
      <span className="datetime-label"><Clock3 size={10}/> HORÁRIO LOCAL</span>
      <b>{clock.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false })}</b>
      <small>{dateLabel}</small>
    </div>
  );
}


function CodeWorkspace() {
  const [tab, setTab] = useState<"html" | "css" | "js" | "ts">("html");
  const [ts, setTs] = useState(() => localStorage.getItem("aether.code.ts") || `const nome: string = "AETHER";
const versao: number = 1;

function iniciar(projeto: string): void {
  console.log("Olá, " + projeto + "! Versão " + versao);
}

iniciar(nome);`);
  const [compiledTs, setCompiledTs] = useState("");
  const [tsStatus, setTsStatus] = useState("TypeScript ainda não compilado.");
  const [html, setHtml] = useState(() => localStorage.getItem("aether.code.html") || `<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Meu projeto AETHER</title>
</head>
<body>
  <main class="demo">
    <h1>Olá, AETHER</h1>
    <p>Projeto criado com HTML5, CSS3 e JavaScript.</p>
    <button id="testar">Testar interação</button>
  </main>
</body>
</html>`);
  const [css, setCss] = useState(() => localStorage.getItem("aether.code.css") || `:root { color-scheme: dark; font-family: system-ui, sans-serif; }
* { box-sizing: border-box; }
body { margin: 0; min-height: 100vh; background: #050b14; color: #dcecff; }
.demo { padding: 32px; }
h1 { color: #45c8ff; }
button { padding: 10px 14px; border: 1px solid #35baff; border-radius: 8px; background: #0b2940; color: white; cursor: pointer; }`);
  const [js, setJs] = useState(() => localStorage.getItem("aether.code.js") || 'console.log("AETHER: JavaScript iniciado");');
  const [showPreview, setShowPreview] = useState(true);
  useEffect(() => { localStorage.setItem("aether.code.html", html); }, [html]);
  useEffect(() => { localStorage.setItem("aether.code.css", css); }, [css]);
  useEffect(() => { localStorage.setItem("aether.code.js", js); }, [js]);
  useEffect(() => { localStorage.setItem("aether.code.ts", ts); }, [ts]);
  const activeJs = tab === "ts" ? compiledTs : js;
  const safeJs = activeJs.replace(/<\/script/gi, "<\\/script");
  const source = html.includes("</head>")
    ? html.replace("</head>", `<style>\n${css}\n</style>\n</head>`).replace("</body>", `<script>\n${safeJs}\n</script>\n</body>`)
    : `<!doctype html><html lang="pt-BR"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"><style>${css}</style></head><body>${html}<script>${safeJs}</script></body></html>`;
  const value = tab === "html" ? html : tab === "css" ? css : tab === "js" ? js : ts;
  const update = tab === "html" ? setHtml : tab === "css" ? setCss : tab === "js" ? setJs : setTs;
  const compileTypeScript = async () => {
    setTsStatus("Carregando compilador TypeScript...");
    try {
      const tsCompiler = await import("typescript");
      const result = tsCompiler.transpileModule(ts, {
        compilerOptions: { target: tsCompiler.ScriptTarget.ES2020, module: tsCompiler.ModuleKind.None, strict: true },
        reportDiagnostics: true
      });
      const errors = (result.diagnostics ?? []).filter(item => item.category === tsCompiler.DiagnosticCategory.Error);
      if (errors.length) {
        setTsStatus(errors.map(item => tsCompiler.flattenDiagnosticMessageText(item.messageText, "\n")).join("\n"));
        return;
      }
      setCompiledTs(result.outputText);
      setTsStatus("Compilado com sucesso. Prévia atualizada.");
      setShowPreview(true);
    } catch (error) {
      setTsStatus(error instanceof Error ? error.message : String(error));
    }
  };
  return <section className="panel code-workspace">
    <div className="panel-heading"><div><small>CODE / PADRÕES WEB MODERNOS</small><h2>HTML5 · CSS3 · JS · TYPESCRIPT</h2></div><span className="tiny-live">LOCAL</span></div>
    <div className="code-toolbar">
      <div className="code-tabs">
        {(["html", "css", "js", "ts"] as const).map(item => <button key={item} className={tab === item ? "active" : ""} onClick={() => setTab(item)}>{item === "html" ? "HTML5" : item === "css" ? "CSS3" : item === "js" ? "JAVASCRIPT" : "TYPESCRIPT"}</button>)}
      </div>
      <button className="preview-toggle" onClick={() => setShowPreview(v => !v)}><Eye size={14}/>{showPreview ? "OCULTAR PRÉVIA" : "MOSTRAR PRÉVIA"}</button>
    </div>
    <label className="code-editor-label"><FileCode2 size={14}/> {tab.toUpperCase()} — EDITOR</label>
    <textarea className="code-editor" spellCheck={false} value={value} onChange={event => update(event.target.value)} aria-label={`Código ${tab.toUpperCase()}`} />
    {tab === "ts" && <div className="python-runtime-note"><span className="green-dot" /> TypeScript é convertido para JavaScript no navegador. {tsStatus} A conversão não substitui uma verificação completa de tipos.</div>}
    <div className="code-workspace-footer"><span>{tab === "ts" ? "TYPESCRIPT → JAVASCRIPT · EXECUÇÃO NO IFRAME" : "EXECUÇÃO ISOLADA NO NAVEGADOR"}</span><button onClick={() => tab === "ts" ? void compileTypeScript() : setShowPreview(true)}><Play size={14}/> {tab === "ts" ? "COMPILAR E EXECUTAR" : "ATUALIZAR PRÉVIA"}</button></div>
    {showPreview && <div className="code-preview-wrap"><div className="code-preview-heading">PRÉ-VISUALIZAÇÃO <span>IFRAME SANDBOX</span></div><iframe title="Prévia do projeto HTML" className="code-preview" sandbox="allow-scripts" srcDoc={source} /></div>}
  </section>;
}


type PyodideRuntime = {
  runPythonAsync: (code: string) => Promise<unknown>;
  setStdout: (options: { batched: (text: string) => void }) => void;
  setStderr: (options: { batched: (text: string) => void }) => void;
};
declare global { interface Window { loadPyodide?: (options: { indexURL: string }) => Promise<PyodideRuntime>; } }
let pythonRuntimePromise: Promise<PyodideRuntime> | null = null;
function loadPythonRuntime(): Promise<PyodideRuntime> {
  if (!pythonRuntimePromise) {
    pythonRuntimePromise = new Promise<PyodideRuntime>((resolve, reject) => {
      const start = () => {
        if (!window.loadPyodide) { reject(new Error("O interpretador Python não foi encontrado.")); return; }
        window.loadPyodide({ indexURL: "https://cdn.jsdelivr.net/pyodide/v0.27.7/full/" }).then(resolve).catch(reject);
      };
      if (window.loadPyodide) { start(); return; }
      const script = document.createElement("script");
      script.src = "https://cdn.jsdelivr.net/pyodide/v0.27.7/full/pyodide.js";
      script.async = true;
      script.onload = start;
      script.onerror = () => reject(new Error("Não foi possível baixar Python. Verifique a conexão e tente novamente."));
      document.head.appendChild(script);
    }).catch(error => { pythonRuntimePromise = null; throw error; });
  }
  return pythonRuntimePromise!;
}
function PythonWorkspace() {
  const [code, setCode] = useState(() => localStorage.getItem("aether.code.python") || 'nome = "AETHER"\nprint(f"Olá, {nome}!")\n\nfor numero in range(1, 4):\n    print(f"Execução Python: {numero}")');
  const [output, setOutput] = useState("O resultado da execução aparecerá aqui.");
  const [status, setStatus] = useState("CARREGANDO");
  const [runtime, setRuntime] = useState<PyodideRuntime | null>(null);
  const [version, setVersion] = useState("");
  useEffect(() => { localStorage.setItem("aether.code.python", code); }, [code]);
  useEffect(() => {
    let active = true;
    loadPythonRuntime().then(async py => {
      py.setStdout({ batched: text => { if (active) setOutput(current => current + text); } });
      py.setStderr({ batched: text => { if (active) setOutput(current => current + text); } });
      const v = await py.runPythonAsync("import sys; sys.version.split()[0]");
      if (active) { setRuntime(py); setVersion(String(v)); setStatus("PRONTO"); setOutput("Python carregado. Pronto para executar."); }
    }).catch(error => { if (active) { setStatus("ERRO"); setOutput(error instanceof Error ? error.message : String(error)); } });
    return () => { active = false; };
  }, []);
  const run = async () => {
    if (!runtime) return;
    setStatus("EXECUTANDO");
    setOutput("");
    try {
      await runtime.runPythonAsync(code);
      setStatus("PRONTO");
      setOutput(current => current || "Código executado sem mensagens de saída.");
    } catch (error) {
      setStatus("ERRO");
      setOutput(error instanceof Error ? error.message : String(error));
    }
  };
  return <section className="panel code-workspace python-workspace">
    <div className="panel-heading"><div><small>PYTHON / INTERPRETADOR NO NAVEGADOR</small><h2>AMBIENTE PYTHON</h2></div><span className="tiny-live">{status}</span></div>
    <div className="python-runtime-note"><span className="green-dot" /> {runtime ? `Python ${version} carregado no navegador` : "A primeira inicialização baixa o interpretador e exige conexão com a internet."}</div>
    <label className="code-editor-label"><FileCode2 size={14}/> MAIN.PY — EDITOR</label>
    <textarea className="code-editor python-editor" spellCheck={false} value={code} onChange={event => setCode(event.target.value)} aria-label="Código Python" />
    <div className="code-workspace-footer"><span>PYTHON VIA WEBASSEMBLY · SEM SERVIDOR</span><button disabled={!runtime || status === "EXECUTANDO"} onClick={() => void run()}><Play size={14}/> EXECUTAR PYTHON</button></div>
    <div className="python-output"><div className="code-preview-heading">CONSOLE / SAÍDA <span>STDOUT / STDERR</span></div><pre>{output}</pre></div>
  </section>;
}


type FlowRule = { id: string; name: string; trigger: string; action: string; enabled: boolean };
const FLOW_STORAGE = "aether.flow.rules";
const EVENT_STORAGE = "aether.local.events";
const VISIT_STORAGE = "aether.module.visits";

function recordAetherEvent(label: string) {
  try {
    const previous = JSON.parse(localStorage.getItem(EVENT_STORAGE) || "[]") as { label: string; at: string }[];
    localStorage.setItem(EVENT_STORAGE, JSON.stringify([{ label, at: new Date().toISOString() }, ...previous].slice(0, 150)));
  } catch { /* storage may be unavailable */ }
}

function FlowWorkspace() {
  const [rules, setRules] = useState<FlowRule[]>(() => {
    try { return JSON.parse(localStorage.getItem(FLOW_STORAGE) || "[]"); } catch { return []; }
  });
  const [name, setName] = useState("");
  const [trigger, setTrigger] = useState("manual");
  const [action, setAction] = useState("log");
  const [feedback, setFeedback] = useState("Crie uma regra e execute quando desejar.");
  useEffect(() => { localStorage.setItem(FLOW_STORAGE, JSON.stringify(rules)); }, [rules]);
  const addRule = (event: FormEvent) => {
    event.preventDefault();
    const clean = name.trim();
    if (!clean) return;
    setRules(current => [{ id: String(Date.now()) + "-" + Math.random().toString(36).slice(2, 7), name: clean, trigger, action, enabled: true }, ...current]);
    setName("");
    setFeedback("Regra salva neste dispositivo.");
    recordAetherEvent("Regra criada: " + clean);
  };
  const runRule = (rule: FlowRule) => {
    if (!rule.enabled) return;
    const result = rule.action === "notify" ? "Notificação local: " + rule.name : "Registro local: " + rule.name;
    recordAetherEvent(result);
    setFeedback(result + " — " + new Date().toLocaleTimeString("pt-BR"));
  };
  useEffect(() => { rules.filter(rule => rule.enabled && rule.trigger === "open").forEach(runRule); }, []);
  return <section className="panel tool-workspace">
    <div className="panel-heading"><div><small>FLOW / AUTOMAÇÃO LOCAL</small><h2>CONSTRUTOR DE FLUXOS</h2></div><span className="tiny-live">SEM IA</span></div>
    <p className="workspace-intro">Monte regras simples que ficam salvas neste navegador. Elas são executadas manualmente; não rodam em segundo plano.</p>
    <form className="flow-builder" onSubmit={addRule}>
      <label>NOME DA REGRA<input value={name} onChange={e => setName(e.target.value)} placeholder="Ex.: Revisar projeto" maxLength={60} /></label>
      <div className="flow-fields">
        <label>GATILHO<select value={trigger} onChange={e => setTrigger(e.target.value)}><option value="manual">Execução manual</option><option value="open">Ao abrir o fluxo</option></select></label>
        <label>AÇÃO<select value={action} onChange={e => setAction(e.target.value)}><option value="log">Adicionar ao registro</option><option value="notify">Exibir aviso no fluxo</option></select></label>
      </div>
      <button className="tool-primary" type="submit" disabled={!name.trim()}>＋ CRIAR REGRA</button>
    </form>
    <div className="tool-feedback"><i />{feedback}</div>
    <div className="tool-list-heading"><b>REGRAS SALVAS</b><span>{rules.length} REGRA(S)</span></div>
    {rules.length === 0 ? <div className="tool-empty">Nenhuma regra criada. Adicione sua primeira automação acima.</div> : <div className="flow-rule-list">{rules.map(rule => <article className="flow-rule" key={rule.id}>
      <div><b>{rule.name}</b><small>{rule.trigger === "manual" ? "MANUAL" : "AO ABRIR"} · {rule.action === "notify" ? "AVISO NO FLUXO" : "REGISTRO LOCAL"}</small></div>
      <button type="button" onClick={() => runRule(rule)} disabled={!rule.enabled}>EXECUTAR</button>
      <button type="button" className="tool-muted" onClick={() => setRules(current => current.filter(item => item.id !== rule.id))}>REMOVER</button>
    </article>)}</div>}
  </section>;
}

function AnalyticsWorkspace() {
  const [visits, setVisits] = useState<Record<string, number>>({});
  const [events, setEvents] = useState<{ label: string; at: string }[]>([]);
  useEffect(() => {
    try {
      setVisits(JSON.parse(localStorage.getItem(VISIT_STORAGE) || "{}"));
      setEvents(JSON.parse(localStorage.getItem(EVENT_STORAGE) || "[]"));
    } catch { setVisits({}); setEvents([]); }
  }, []);
  const totalVisits = Object.values(visits).reduce((sum, value) => sum + value, 0);
  const ordered = Object.entries(visits).sort((a, b) => b[1] - a[1]);
  const maxVisits = Math.max(1, ...Object.values(visits));
  return <section className="panel tool-workspace">
    <div className="panel-heading"><div><small>ANALYTICS / DADOS LOCAIS</small><h2>ANÁLISE DE USO</h2></div><span className="tiny-live">DISPOSITIVO</span></div>
    <p className="workspace-intro">Indicadores calculados a partir da navegação e das ações registradas neste navegador. Não são métricas de servidor.</p>
    <div className="analytics-summary">
      <div><small>ACESSOS A SETORES</small><b>{totalVisits}</b></div>
      <div><small>EVENTOS REGISTRADOS</small><b>{events.length}</b></div>
      <div><small>SETORES UTILIZADOS</small><b>{ordered.length}</b></div>
    </div>
    <div className="tool-list-heading"><b>USO POR SETOR</b><span>CONTAGEM LOCAL</span></div>
    <div className="usage-bars">{["CORE","FLOW","CODE","PYTHON","ANALYTICS","SYSTEM"].map(key => <div className="usage-row" key={key}><span>{key}</span><div><i style={{width: (((visits[key] || 0) / maxVisits) * 100) + "%"}} /></div><b>{visits[key] || 0}</b></div>)}</div>
    <div className="tool-list-heading"><b>ATIVIDADE RECENTE</b><span>ATÉ 150 EVENTOS</span></div>
    {events.length === 0 ? <div className="tool-empty">Ainda não há eventos registrados.</div> : <div className="local-event-list">{events.slice(0, 12).map((event, index) => <div key={event.at + "-" + index}><time>{new Date(event.at).toLocaleString("pt-BR")}</time><span>{event.label}</span></div>)}</div>}
  </section>;
}

function SystemWorkspace() {
  const [online, setOnline] = useState(navigator.onLine);
  const [motion, setMotion] = useState(() => localStorage.getItem("aether.reduceMotion") === "true");
  const [status, setStatus] = useState("Preferências locais carregadas.");
  useEffect(() => {
    const update = () => setOnline(navigator.onLine);
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    return () => { window.removeEventListener("online", update); window.removeEventListener("offline", update); };
  }, []);
  useEffect(() => {
    localStorage.setItem("aether.reduceMotion", String(motion));
    document.documentElement.dataset.aetherMotion = motion ? "reduced" : "normal";
  }, [motion]);
  const exportData = () => {
    const keys = [FLOW_STORAGE, EVENT_STORAGE, VISIT_STORAGE, "aether.reduceMotion", "aether.code.html", "aether.code.css", "aether.code.js", "aether.code.ts", "aether.code.python"];
    const data = Object.fromEntries(keys.map(key => [key, localStorage.getItem(key)]));
    const blob = new Blob([JSON.stringify({ exportedAt: new Date().toISOString(), app: "AETHER", data }, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url; anchor.download = "aether-dados-locais.json"; anchor.click();
    URL.revokeObjectURL(url);
    setStatus("Exportação preparada.");
  };
  const clearData = () => {
    if (!window.confirm("Apagar regras, códigos, eventos e contagens locais do AETHER neste navegador?")) return;
    [FLOW_STORAGE, EVENT_STORAGE, VISIT_STORAGE, "aether.code.html", "aether.code.css", "aether.code.js", "aether.code.ts", "aether.code.python"].forEach(key => localStorage.removeItem(key));
    setStatus("Dados locais apagados. Recarregue o AETHER para iniciar um ambiente limpo.");
  };
  return <section className="panel tool-workspace">
    <div className="panel-heading"><div><small>SYSTEM / CONFIGURAÇÃO</small><h2>CONTROLE DO AMBIENTE</h2></div><span className="tiny-live">LOCAL</span></div>
    <p className="workspace-intro">Gerencie preferências e dados armazenados somente neste navegador.</p>
    <div className="system-status-grid">
      <div><small>CONEXÃO</small><b className={online ? "status-good" : "status-warn"}>{online ? "ONLINE" : "OFFLINE"}</b></div>
      <div><small>ARMAZENAMENTO</small><b>NAVEGADOR</b></div>
      <div><small>INSTALAÇÃO</small><b>PWA DISPONÍVEL</b></div>
    </div>
    <label className="setting-row"><span><b>Reduzir animações</b><small>Desativa movimentos decorativos para priorizar acessibilidade e desempenho.</small></span><input type="checkbox" checked={motion} onChange={e => setMotion(e.target.checked)} /></label>
    <div className="system-actions"><button className="tool-primary" onClick={exportData}>↓ EXPORTAR DADOS</button><button className="tool-danger" onClick={clearData}>APAGAR DADOS LOCAIS</button></div>
    <div className="tool-feedback"><i />{status}</div>
    <div className="system-note">O AETHER não envia esses dados para um servidor. A execução Python precisa de internet na primeira inicialização; o núcleo PWA pode manter arquivos já armazenados em cache.</div>
  </section>;
}

function App() {
  const [active, setActive] = useState<ModuleKey>("CORE");
  const [menuOpen, setMenuOpen] = useState(false);
  const [command, setCommand] = useState("");
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [installHelp, setInstallHelp] = useState(false);
  const [installed, setInstalled] = useState(() => window.matchMedia("(display-mode: standalone)").matches || Boolean((navigator as Navigator & { standalone?: boolean }).standalone));
  useEffect(() => {
    const handler = (event: Event) => { event.preventDefault(); setInstallPrompt(event as BeforeInstallPromptEvent); };
    const installedHandler = () => { setInstalled(true); setInstallPrompt(null); setInstallHelp(false); };
    window.addEventListener("beforeinstallprompt", handler);
    window.addEventListener("appinstalled", installedHandler);
    return () => {
      window.removeEventListener("beforeinstallprompt", handler);
      window.removeEventListener("appinstalled", installedHandler);
    };
  }, []);
  useEffect(() => {
    try {
      const visits = JSON.parse(localStorage.getItem(VISIT_STORAGE) || "{}") as Record<string, number>;
      visits[active] = (visits[active] || 0) + 1;
      localStorage.setItem(VISIT_STORAGE, JSON.stringify(visits));
      recordAetherEvent("Setor acessado: " + active);
    } catch { /* local analytics is optional */ }
  }, [active]);
  const installApp = async () => {
    if (installed) { setInstallHelp(true); return; }
    if (!installPrompt) { setInstallHelp(true); return; }
    try {
      await installPrompt.prompt();
      const choice = await installPrompt.userChoice;
      if (choice.outcome === "accepted") setInstallHelp(false);
      setInstallPrompt(null);
    } catch { setInstallHelp(true); }
  };
  const [events, setEvents] = useState(["Núcleo visual inicializado.", "Setores locais disponíveis.", "Painel de comando pronto."]);

  const runCommand = () => {
    const value = command.trim();
    if (!value) return;
    setEvents(current => [`Comando recebido: ${value}`, ...current].slice(0, 5));
    setCommand("");
  };

  const current = modules.find(item => item.key === active)!;

  return (
    <main className="command-center">
      <div className="ambient ambient-one" /><div className="ambient ambient-two" />
      <header className="topbar">
        <button className="mobile-menu icon-button" onClick={() => setMenuOpen(!menuOpen)} aria-label="Abrir menu">{menuOpen ? <X /> : <Menu />}</button>
        <a className="brand" href="#" onClick={() => setActive("CORE")}>
          <span className="brand-mark"><Aperture size={29} /></span>
          <span><b>AETHER</b><small>GLOBAL COMMAND WORKSPACE</small></span>
        </a>
        <nav className="top-nav">
          {modules.map(item => <button key={item.key} className={active === item.key ? "active" : ""} onClick={() => setActive(item.key)}>{item.key}</button>)}
        </nav>
        <div className="top-meta"><span className="system-live demo-live"><i /> MODO LOCAL</span><button className="install-app-button" onClick={() => void installApp()}><Download size={15}/> {installed ? "INSTALADO" : "INSTALAR APP"}</button></div>
      </header>

      {installHelp && <div className="install-help" role="dialog" aria-label="Como instalar o AETHER"><button className="install-help-close" onClick={() => setInstallHelp(false)} aria-label="Fechar">×</button><b>{installed ? "AETHER JÁ INSTALADO" : "INSTALAR AETHER"}</b><p>{installed ? "O aplicativo já está instalado neste dispositivo." : "No Android/Chrome: abra o menu ⋮ e escolha “Instalar aplicativo” ou “Adicionar à tela inicial”. No iPhone/iPad: toque em Compartilhar e depois em “Adicionar à Tela de Início”. No computador: use o ícone de instalação na barra de endereço, quando disponível."}</p></div>}
      <div className={`mobile-drawer ${menuOpen ? "open" : ""}`}>
        {modules.map(item => <button key={item.key} onClick={() => { setActive(item.key); setMenuOpen(false); }}><item.icon size={17} />{item.label}</button>)}
      </div>

      <section className="status-strip">
        <span><i className="pulse-dot" /> CENTRAL OPERACIONAL</span><span>AMBIENTE: LOCAL / DEMONSTRAÇÃO</span><span>PROTOCOLO AETHER-01</span><span className="status-secure"><LockKeyhole size={12} /> CAMADA VISUAL SEGURA</span>
      </section>

      <section className="workspace">
        <aside className="panel agent-panel">
          <div className="panel-heading"><div><small>01 / AMBIENTE LOCAL</small><h2>ESTAÇÃO DE TRABALHO</h2></div><span className="tiny-live">OFFLINE</span></div>
          <div className="security-list">
            <span><i /> Sem login ou cadastro</span>
            <span><i /> Sem módulo administrativo</span>
            <span><i /> Sem serviços de IA</span>
            <span><i /> Execução local no navegador</span>
          </div>
          <div className="panel-foot"><span className="green-dot" /> MODO INDEPENDENTE <b>LOCAL</b></div>
        </aside>

        <section className="center-column">
          {active === "CODE" ? <CodeWorkspace /> : active === "PYTHON" ? <PythonWorkspace /> : active === "FLOW" ? <FlowWorkspace /> : active === "ANALYTICS" ? <AnalyticsWorkspace /> : active === "SYSTEM" ? <SystemWorkspace /> : <>

          <div className="panel globe-panel">
            <div className="panel-heading"><div><small>02 / VISÃO OPERACIONAL</small><h2>{active === "CORE" ? "CENTRAL OPERACIONAL" : current.label.toUpperCase()}</h2></div><span className="coordinate">NÚCLEO // 001</span></div>
            <div className="globe-stage">
              <div className="core-interface">
                <div className="core-brandline">
                  <button className="core-brand" onClick={() => setActive("CORE")} aria-label="Voltar ao núcleo AETHER">
                    <span className="core-brand-mark"><Aperture size={22} /></span>
                    <span><b>AETHER</b><small>GLOBAL COMMAND WORKSPACE</small></span>
                  </button>
                  <div className="core-ethics"><ShieldCheck size={13} /><span>PRIVACIDADE</span><small>SEM CONTAS / SEM IA</small></div>
                  <CoreDateTime />
                </div>
                <nav className="core-navigation" aria-label="Navegação da central">
                  {modules.map(item => <button key={item.key} className={active === item.key ? "active" : ""} onClick={() => setActive(item.key)}><item.icon size={13}/><span>{item.key}</span></button>)}
                </nav>
                <div className="core-statusline"><span><i/> CENTRAL OPERACIONAL</span><span>PROTOCOLO AETHER-01</span><span><LockKeyhole size={10}/> CAMADA VISUAL SEGURA</span><span>MODO DEMONSTRAÇÃO</span></div>
              </div>
              <div className="core-particles" aria-hidden="true">
                {Array.from({ length: 18 }, (_, index) => <i key={index} className={`core-particle particle-${index + 1}`} />)}
              </div>
              <div className="core-energy-rings" aria-hidden="true"><i /><i /><i /></div>
              <div className="core-scan-grid" aria-hidden="true" />
              <div className="sector-orbits" aria-label="Setores da central de inteligência">
                {modules.slice(1).map((item, index) => <button type="button" key={item.key} className={`sector-orb sector-orb-${index + 1} ${active === item.key ? "selected" : ""}`} onClick={() => setActive(item.key)} aria-label={item.label}>
                  <span className="sector-orb-ring" /><item.icon size={22} /><b>{item.key}</b><small>{item.label}</small>
                </button>)}
              </div>
              <div className="embedded-info embedded-info-left">
                <small>WORKSPACE / MODULES</small><b>SETORES AETHER</b><span><i /> CORE</span><span><i /> FLOW</span><span><i /> CODE</span><span><i /> ANALYTICS</span><span><i /> SYSTEM</span>
              </div>
              <div className="embedded-info embedded-info-right">
                <small>CORE / TELEMETRY</small><b>SISTEMA LOCAL</b><div className="embedded-bars"><i /><i /><i /><i /><i /><i /><i /></div><span>STATUS: DEMONSTRAÇÃO</span><span>BACKEND: DESCONECTADO</span>
              </div>
              <div className="embedded-info embedded-info-bottom">
                <small>SYSTEM MATRIX</small><b>{current.label.toUpperCase()}</b><span>SELECIONE UMA ESFERA FLUTUANTE PARA ACESSAR UM SETOR</span>
              </div>
              <div className="command-room" aria-hidden="true">
                <div className="room-ceiling"><span /><i /><b /></div>
                <div className="room-window room-window-left"><i /><i /><i /><i /></div>
                <div className="room-window room-window-right"><i /><i /><i /><i /></div>
                <div className="room-horizon" />
                <div className="room-wall-display wall-display-left"><small>NETWORK / NODES</small><b /><b /><b /><i /><i /><i /></div>
                <div className="room-wall-display wall-display-right"><small>CORE / TELEMETRY</small><div><i /><i /><i /><i /><i /><i /></div><b /><b /></div>
                <div className="room-floor"><i /><i /><i /><i /><b /></div>
                <div className="floor-light floor-light-left" />
                <div className="floor-light floor-light-right" />
                <div className="holo-console">
                  <div className="console-module console-left"><small>CORE MATRIX</small><b /><b /><b /><i /></div>
                  <div className="console-module console-center"><small>COMMAND INTERFACE</small><div className="console-orbit"><i /><i /><i /></div><span>AETHER / 001</span></div>
                  <div className="console-module console-right"><small>SYSTEM SIGNAL</small><div className="console-bars"><i /><i /><i /><i /><i /><i /><i /><i /></div><b /><b /><b /></div>
                </div>
              </div>
              <div className="orbit orbit-a" /><div className="orbit orbit-b" /><div className="orbit orbit-c" />
              <div className="globe-halo" /><div className="globe"><div className="globe-grid" /><div className="globe-shine" /></div>
              <div className="core-label"><span><i /> CORE SIGNAL</span><b>AETHER</b><small>LOCAL WORKSPACE</small></div>
              <div className="orbit-tag tag-one"><Network size={13} /> REDE SINCRONIZADA</div><div className="orbit-tag tag-two"><Zap size={13} /> NÚCLEO ATIVO</div>
              <div className="crosshair crosshair-one" /><div className="crosshair crosshair-two" />
              <div className="hud-corner hud-tl"><span>SYS / CORE</span><b>01.001</b></div>
              <div className="hud-corner hud-tr"><span>LINK STATUS</span><b>LOCAL PREVIEW</b></div>
              <div className="hud-corner hud-bl"><span>ARCHITECTURE</span><b>MODULAR // 06</b></div>
              <div className="hud-corner hud-br"><span>SECURITY LAYER</span><b>NOT CONNECTED</b></div>
              <div className="scan-beam" />
              <div className="core-readout readout-left"><i /> CORE FREQUENCY <b>--.--</b></div>
              <div className="core-readout readout-right"><i /> NODE MATRIX <b>06 / 06</b></div>
              <div className="core-bottom-label">AETHER COMMAND NETWORK <span>VISUALIZATION ONLY</span></div>
            </div>
            <div className="globe-footer"><span><i /> SINAL DO NÚCLEO</span><b>ESTÁVEL</b><span className="footer-divider" /><span>LATÊNCIA LOCAL</span><b>—</b></div>
          </div>
          <div className="lower-grid">
            <div className="panel map-panel"><div className="panel-heading"><div><small>03 / CONECTIVIDADE</small><h2>REDE DE SISTEMAS</h2></div><Network size={17} /></div><div className="network-visual"><div className="network-node node-main"><Atom /></div><div className="network-node node-a"><Cpu /></div><div className="network-node node-b"><Database /></div><div className="network-node node-c"><Workflow /></div><div className="network-node node-d"><Code2 /></div><div className="network-line line-a" /><div className="network-line line-b" /><div className="network-line line-c" /><div className="network-line line-d" /></div><div className="map-caption">TOPOLOGIA DO ECOSSISTEMA <span>MAPA CONCEITUAL</span></div></div>
            <div className="panel activity-panel"><div className="panel-heading"><div><small>04 / REGISTRO DE EVENTOS</small><h2>ATIVIDADE RECENTE</h2></div><Activity size={17} /></div><div className="event-list">{events.map((event, i) => <div className="event" key={event + i}><span className={i === 0 ? "event-dot bright" : "event-dot"} /><small>{new Date().toLocaleTimeString("pt-BR", { hour12: false })}</small><p>{event}</p></div>)}</div></div>
          </div>
          </>}
        </section>
        <aside className="right-column">
          <div className="panel telemetry-panel"><div className="panel-heading"><div><small>05 / TELEMETRIA</small><h2>SISTEMA EM TEMPO REAL</h2></div><Activity size={17} /></div><div className="metric-grid"><Metric label="CPU LOCAL" value="—" /><Metric label="GPU LOCAL" value="—" tone="gold" /><Metric label="MEMÓRIA" value="—" tone="violet" /><Metric label="REDE" value="—" /></div><div className="telemetry-chart"><div className="chart-grid" /><svg viewBox="0 0 320 80" preserveAspectRatio="none" aria-label="Gráfico ilustrativo"><polyline points="0,60 18,55 32,61 48,42 62,50 78,35 94,46 110,31 126,39 142,25 158,34 174,18 190,30 206,24 222,39 238,19 254,27 270,11 288,21 304,8 320,15" /></svg></div><div className="chart-legend"><span>SINAL ILUSTRATIVO</span><b>DADOS DEMONSTRATIVOS</b></div></div>
          <div className="panel security-panel"><div className="panel-heading"><div><small>06 / DEFESA DIGITAL</small><h2>SEGURANÇA</h2></div><ShieldCheck size={18} /></div><div className="security-core"><div className="shield-orb"><ShieldCheck size={30} /></div><div><b>CAMADA VISUAL</b><small>SEM CONEXÃO DE SEGURANÇA REAL</small></div></div><div className="security-list"><span><i /> Interface carregada</span><span><i /> Sem credenciais armazenadas</span><span><i /> Backend ainda não conectado</span></div></div>
          <div className="panel resources-panel"><div className="panel-heading"><div><small>07 / CAPACIDADE</small><h2>RECURSOS</h2></div><Cpu size={17} /></div>{["Processamento visual","Armazenamento","Conectividade"].map(label => <div className="resource" key={label}><span>{label}</span><b>AGUARDANDO BACKEND</b><div><i /></div></div>)}</div>
        </aside>
      </section>

      <footer className="command-dock">
        <div className="terminal-panel"><div className="dock-title"><span><Terminal size={14} /> COMMAND TERMINAL</span><small>LOCAL INPUT</small></div><div className="terminal-lines"><p><i>&gt;</i> AETHER interface initialized</p><p><i>&gt;</i> Awaiting authorized operator input</p></div><form onSubmit={event => { event.preventDefault(); runCommand(); }}><span>›</span><input value={command} onChange={event => setCommand(event.target.value)} placeholder="Digite um comando de demonstração..." aria-label="Comando de demonstração" /><button type="submit" aria-label="Enviar comando"><Command size={16} /></button></form></div>
        <div className="dock-center"><div className="dock-emblem"><Orbit size={27} /></div><b>AETHER</b><small>COMMAND INTERFACE</small></div>
        <div className="operation-panel"><div className="dock-title"><span><Gauge size={14} /> MODO DE OPERAÇÃO</span><small>V1 / PREVIEW</small></div><div className="operation-mode"><div className="mode-icon"><Aperture size={22} /></div><div><b>AMBIENTE DE PRÉ-VISUALIZAÇÃO</b><small>FUNÇÕES REAIS SERÃO CONECTADAS NAS PRÓXIMAS FASES</small></div></div><div className="mode-bars"><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /></div></div>
      </footer>
      <div className="bottom-line"><span>AETHER SYSTEMS <b>V0.1.0</b></span><span>PROTÓTIPO VISUAL · SEM SERVIÇOS CONECTADOS</span><span>IMAGINE <i>•</i> CRIE <i>•</i> EVOLUA</span></div>
    </main>
  );
}

export default App;