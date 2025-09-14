import React, { useState, useEffect, useRef } from "react";
import { useToast } from "../toast/ToastProvider";

/** Ícones em SVG */
function Icon({ name }) {
  const common = { width: 22, height: 22, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" };

  switch (name) {
    case "close": // X
      return (
        <svg {...common}><path d="M18 6L6 18M6 6l12 12" /></svg>
      );
    case "dots": // meatballs horizontal …
      return (
        <svg {...common}><circle cx="5" cy="12" r="1.75" /><circle cx="12" cy="12" r="1.75" /><circle cx="19" cy="12" r="1.75" /></svg>
      );
    case "kebab": // kebab vertical ⋮
      return (
        <svg {...common}><circle cx="12" cy="5" r="1.75" /><circle cx="12" cy="12" r="1.75" /><circle cx="12" cy="19" r="1.75" /></svg>
      );
    case "grid": // apps 3x3
      return (
        <svg {...common}>
          {[3, 12, 21].flatMap(x => [3, 12, 21].map(y => <circle key={`${x}-${y}`} cx={x} cy={y} r="1.6" />))}
        </svg>
      );
    case "lines": // hamburger clássico ≡ (3 linhas)
    default:
      return (
        <svg {...common}><path d="M4 6h16M4 12h16M4 18h16" /></svg>
      );
  }
}

export default function TopBar({
  theme,
  onToggleTheme,
  counters,
  onCopyAll,
  onClear,
  onRetry,
  onStop,
  menuIcon = "dots" // <<< escolha: 'dots' | 'kebab' | 'grid' | 'lines'
}) {
  const [open, setOpen] = useState(false);
  const panelRef = useRef(null);
  const toast = useToast();

  const safe = counters || { total: 0, ok: 0, proc: 0, err: 0 };
  const canCopy  = safe.ok   > 0;
  const canRetry = safe.err  > 0;
  const canStop  = safe.proc > 0;
  const canClear = safe.total> 0;

  // Click-outside (ignora clique no botão)
  useEffect(() => {
    function onDocClick(e) {
      if (!open) return;
      if (e.target.closest?.(".hamburger")) return;
      if (!panelRef.current) return;
      if (!panelRef.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener("click", onDocClick);
    return () => document.removeEventListener("click", onDocClick);
  }, [open]);

  // ESC fecha
  useEffect(() => {
    function onKey(e) { if (e.key === "Escape") setOpen(false); }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  return (
    <header className="site-header" role="banner">
      <div className="site-header__inner">
        <div className="brand">
          <span className="brand__logo" aria-hidden>🎧</span>
          <span className="brand__name">Notavoice</span>

          <ul className="counters desktop-only" aria-label="Contadores">
            <li className="chip">Total {counters.total}</li>
            <li className="chip chip--ok">OK {counters.ok}</li>
            <li className="chip chip--proc">Proc {counters.proc}</li>
            <li className="chip chip--err">Erro {counters.err}</li>
          </ul>
        </div>

        <nav className="actions desktop-only" aria-label="Ações">
          <button
            className="icon-btn"
            disabled={!canCopy}
            title={canCopy ? "Copiar tudo" : "Sem transcrições ainda"}
            onClick={() => {
              if (!canCopy) return toast.info("Adicione e transcreva áudios primeiro.");
              onCopyAll();
              toast.success("Tudo copiado!");
            }}
          >🧾</button>

          <button
            className="icon-btn"
            disabled={!canRetry}
            title={canRetry ? "Reprocessar erros" : "Sem erros para reprocessar"}
            onClick={() => {
              if (!canRetry) return toast.info("Nenhum erro para reprocessar.");
              onRetry();
              toast.info("Reprocessando erros…");
            }}
          >↻</button>

          <button
            className="icon-btn"
            disabled={!canStop}
            title={canStop ? "Parar processamento" : "Nada processando agora"}
            onClick={() => {
              if (!canStop) return toast.info("Nenhum item em processamento.");
              onStop();
              toast.warning("Processamento interrompido.");
            }}
          >⏹️</button>

          <button
            className="icon-btn"
            disabled={!canClear}
            title={canClear ? "Limpar tudo" : "Nada para limpar"}
            onClick={() => {
              if (!canClear) return toast.info("Nada para limpar.");
              onClear();
              toast.info("Lista limpa.");
            }}
          >🧹</button>
          <button className="icon-btn"
            onClick={() => {
              onToggleTheme();
              toast.show(theme === "light" ? "Tema escuro" : "Tema claro");
            }}
            title="Alternar tema" aria-label="Alternar tema">
            {theme === "light" ? "🌙" : "☀️"}
          </button>
        </nav>

        {/* Botão mobile */}
        <button
          className={`hamburger mobile-only ${open ? "is-open" : ""}`}
          aria-label="Menu"
          aria-expanded={open}
          aria-controls="mobile-panel"
          onClick={() => setOpen(o => !o)}
        >
          <Icon name={open ? "close" : menuIcon} />
        </button>
      </div>

      {/* Overlay */}
      <div className={`mobile-overlay ${open ? "show" : ""}`} onClick={() => setOpen(false)} />

      {/* Painel mobile */}
      <div
        id="mobile-panel"
        ref={panelRef}
        className={`mobile-panel mobile-only ${open ? "open" : ""}`}
      >
        <ul className="counters m-grid" aria-label="Contadores">
          <li className="chip chip--soft">Total {counters.total}</li>
          <li className="chip chip--ok chip--soft">OK {counters.ok}</li>
          <li className="chip chip--proc chip--soft">Proc {counters.proc}</li>
          <li className="chip chip--err chip--soft">Erro {counters.err}</li>
        </ul>

        <nav className="mobile-actions" aria-label="Ações">
          <button onClick={() => { onCopyAll(); toast.success("Tudo copiado!"); setOpen(false); }}>🧾  Copiar tudo</button>
          <button onClick={() => { onRetry(); toast.info("Reprocessando erros…"); setOpen(false); }}>↻  Reprocessar erros</button>
          <button onClick={() => { onStop(); toast.warning("Processamento interrompido."); setOpen(false); }}>⏹️  Parar processamento</button>
          <button onClick={() => { onClear(); toast.info("Lista limpa."); setOpen(false); }}>🧹  Limpar tudo</button>
          <button onClick={() => { onToggleTheme(); toast.show(theme === "light" ? "Tema escuro" : "Tema claro"); }}>
            {theme === "light" ? "🌙  Tema escuro" : "☀️  Tema claro"}
          </button>
        </nav>
      </div>
    </header>
  );
}
