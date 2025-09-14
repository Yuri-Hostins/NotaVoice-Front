import React, { useMemo, useRef, useState } from "react";
import { transcribeOne } from "../utils/api";
import UploadPanel from "../components/homepage/UploadPanel";
import ResultsList from "../components/homepage/ResultsList";
import TopBar from "../components/homepage/TopBar";
import useTheme from "../hooks/useTheme";
import Footer from "../components/layout/footer";
import "../styles/homepage.css";

const LIMIT_CONCURRENCY = 3;

export default function HomePage() {
  const [items, setItems] = useState([]); // [{name,file?,status:'processando'|'ok'|'erro',text?,error?}]
  const [log, setLog] = useState([]);
  const { theme, toggle: toggleTheme } = useTheme();
  const abortRef = useRef({ stop: false });

  const counters = useMemo(() => ({
    total: items.length,
    ok: items.filter(i => i.status === "ok").length,
    proc: items.filter(i => i.status === "processando").length,
    err: items.filter(i => i.status === "erro").length
  }), [items]);

  const addLog = (msg) => setLog(p => [msg, ...p].slice(0, 200));

  function addFiles(files) {
    const newItems = files.map(f => ({ name: f.name, file: f, status: "processando" }));
    setItems(prev => [...newItems, ...prev]);
    processQueue(newItems);
  }

  async function processQueue(queue) {
    const executing = [];
    abortRef.current.stop = false;

    const patch = (name, patchObj) => {
      setItems(prev => prev.map(i => (i.name === name ? { ...i, ...patchObj } : i)));
    };

    async function run(it) {
      try {
        if (abortRef.current.stop) throw new Error("Processo interrompido");
        const { text } = await transcribeOne(it.file);
        patch(it.name, { status: "ok", text });
        addLog(`✅ ${it.name}`);
      } catch (e) {
        patch(it.name, { status: "erro", error: e.message || "Falha na transcrição" });
        addLog(`❌ ${it.name} — ${e.message || "erro"}`);
      }
    }

    for (const it of queue) {
      const p = run(it).finally(() => {
        const idx = executing.indexOf(p);
        if (idx >= 0) executing.splice(idx, 1);
      });
      executing.push(p);
      if (executing.length >= LIMIT_CONCURRENCY) {
        await Promise.race(executing);
      }
    }
    await Promise.all(executing);
  }

  function clearAll() {
    setItems([]);
    setLog([]);
  }

  function copyAll() {
    const all = items.filter(i => i.text).map(i => `# ${i.name}\n${i.text}`).join("\n\n---\n\n");
    if (!all) return alert("Nada para copiar ainda.");
    navigator.clipboard?.writeText(all);
    addLog("📋 Copiado tudo para a área de transferência");
  }

  function retryErrors() {
    const failed = items.filter(i => i.status === "erro" && i.file);
    if (!failed.length) return;
    const reset = failed.map(i => ({ ...i, status: "processando", error: undefined }));
    setItems(prev => prev.map(i => (i.status === "erro" ? reset.shift() : i)));
    processQueue(failed);
  }

  function stopProcessing() {
    abortRef.current.stop = true;
    addLog("⏹️ Interrompido pelo usuário");
  }

  return (
    <div className="hp-root" data-theme={theme}>
      <TopBar
        theme={theme}
        onToggleTheme={toggleTheme}
        counters={counters}
        onCopyAll={copyAll}
        onClear={clearAll}
        onRetry={retryErrors}
        onStop={stopProcessing}
        menuIcon="lines"   // "dots" | "kebab" | "grid" | "lines"
      />

      <main className="hp-main">
        <section className="hp-grid">
          <UploadPanel onFiles={addFiles} />
          <section className="hp-card hp-results">
            <ResultsList items={items} />
          </section>
        </section>

        <section className="hp-card">
          <h3>Log</h3>
          <pre className="hp-log">{log.join("\n") || "—"}</pre>
        </section>
      </main>

      <Footer />
    </div>
  );
}
