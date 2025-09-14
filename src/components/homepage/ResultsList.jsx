import React from "react";
import { useToast } from "../toast/ToastProvider";

export default function ResultsList({ items }) {
  const toast = useToast();

  if (!items.length) return <p>Nenhum item ainda.</p>;

function downloadTxt(name, text) {
  try {
    const baseName = (name || "transcricao").replace(/\.[^/.]+$/, "");
    const safeName = baseName.replace(/[\\/:*?"<>|]+/g, "_") + ".txt";
    if (typeof text !== "string" || !text.length) {
      toast.error("Sem conteúdo para baixar.");
      return;
    }

    toast.info("Iniciando download…", { duration: 1800 });

    // BOM ajuda acentuação no Windows/Notepad
    const BOM = "\uFEFF";
    const blob = new Blob([BOM, text], { type: "text/plain;charset=utf-8" });

    // Edge antigo (msSaveOrOpenBlob)
    if (window.navigator && "msSaveOrOpenBlob" in window.navigator) {
      window.navigator.msSaveOrOpenBlob(blob, safeName);
      toast.success("Download iniciado!");
      return;
    }

    const url = URL.createObjectURL(blob);
    try {
      const a = document.createElement("a");
      a.href = url;
      a.download = safeName;
      a.rel = "noopener";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      toast.success("Download iniciado!");
    } finally {
      // dá um respiro antes de revogar
      setTimeout(() => URL.revokeObjectURL(url), 1200);
    }
  } catch (e) {
    // Fallback derradeiro via data: URL
    try {
      const dataUrl = "data:text/plain;charset=utf-8," + encodeURIComponent(text || "");
      const a = document.createElement("a");
      a.href = dataUrl;
      a.download = (name || "transcricao").replace(/\.[^/.]+$/, "") + ".txt";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      toast.success("Download iniciado!");
    } catch (err) {
      toast.error("Falha ao baixar .txt");
      console.error("downloadTxt error:", e, err);
    }
  }
}
  return (
    <div className="rl-wrap">
      {items.map(it => (
        <article key={it.name} className="rl-item">
          <header className="rl-head">
            <strong className="rl-name" title={it.name}>{it.name}</strong>
            <span className={`rl-status ${it.status}`}>{it.status}</span>
          </header>

          {it.text && (
            <>
              <p className="rl-text">{it.text}</p>
              <div className="rl-actions">
                <button
                  onClick={() => {
                    navigator.clipboard?.writeText(it.text);
                    toast.success("Transcrição copiada!");
                  }}
                >
                  Copiar
                </button>
                <button onClick={() => downloadTxt(it.name, it.text)}>
                  Baixar .txt
                </button>
              </div>
            </>
          )}

          {it.error && <p className="rl-error">Erro: {it.error}</p>}
        </article>
      ))}
    </div>
  );
}
