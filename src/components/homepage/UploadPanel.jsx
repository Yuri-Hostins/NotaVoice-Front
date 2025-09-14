import React, { useCallback, useMemo, useRef, useState } from "react";

const ACCEPTED = [
  "audio/ogg","audio/opus","audio/webm","audio/mpeg","audio/mp3","audio/wav","audio/x-m4a","audio/mp4"
];
const ACCEPT_EXT = /\.(ogg|opus|webm|mp3|wav|m4a|mp4)$/i;

// limites opcionais (ajuste à vontade)
const MAX_FILES = 20;
const MAX_MB_PER_FILE = 20;

export default function UploadPanel({ onFiles }) {
  const [pending, setPending] = useState([]); // [{id,name,size,type,file,issue?}]
  const [warn, setWarn] = useState("");
  const inputRef = useRef(null);

  const choose = () => inputRef.current?.click();

  // tamanho bonito
  const fmt = (bytes) => {
    if (bytes == null) return "";
    const mb = bytes / (1024 * 1024);
    return mb >= 1 ? `${mb.toFixed(1)} MB` : `${(bytes/1024).toFixed(0)} KB`;
  };

  const summary = useMemo(() => {
    const total = pending.length;
    const invalid = pending.filter(p => !!p.issue).length;
    const bytes = pending.reduce((s,p)=>s+(p.size||0),0);
    return { total, invalid, bytes };
  }, [pending]);

  const addFiles = (fileList) => {
    const cur = [...pending];
    const fresh = [];
    const problems = [];

    for (const f of Array.from(fileList)) {
      const id = `${f.name}-${f.size}-${f.lastModified}-${Math.random().toString(36).slice(2,7)}`;
      let issue = null;
      if (!ACCEPTED.includes(f.type) && !ACCEPT_EXT.test(f.name)) {
        issue = "Formato não suportado";
      } else if (f.size > MAX_MB_PER_FILE * 1024 * 1024) {
        issue = `Arquivo acima de ${MAX_MB_PER_FILE}MB`;
      }
      fresh.push({ id, name: f.name, size: f.size, type: f.type, file: f, issue });
      if (issue) problems.push(`${f.name} — ${issue}`);
    }

    const combined = [...cur, ...fresh].slice(0, MAX_FILES);
    if (combined.length < cur.length + fresh.length) {
      problems.push(`Limite de ${MAX_FILES} arquivos por lote`);
    }

    setPending(combined);
    setWarn(problems.join("\n"));
  };

  const onDrop = useCallback((e) => {
    e.preventDefault(); e.stopPropagation();
    addFiles(e.dataTransfer.files);
  }, [pending]);

  const onChangeInput = (e) => {
    if (!e.target.files?.length) return;
    addFiles(e.target.files);
    e.target.value = "";
  };

  const removeOne = (id) => setPending(p => p.filter(x => x.id !== id));
  const clearAll = () => { setPending([]); setWarn(""); };

  const confirmSend = () => {
    const okFiles = pending.filter(p => !p.issue).map(p => p.file);
    if (!okFiles.length) { setWarn("Nenhum arquivo válido para enviar."); return; }
    onFiles(okFiles);               // 🔔 dispara para o fluxo existente
    setPending([]); setWarn("");    // limpa a pré-lista
  };

  return (
    <section className="up-card">
      <div className="up-head">
        <div>
          <h2>Enviar áudios</h2>
          <p className="up-sub">
            WhatsApp (.ogg/.opus) e outros formatos (.webm, .mp3, .wav, .m4a). Máx. {MAX_FILES} arquivos · {MAX_MB_PER_FILE}MB/arquivo.
          </p>
        </div>
        <div className="up-cta">
          <button
            className="up-btn up-btn-primary"
            onClick={confirmSend}
            disabled={!pending.length || pending.every(p=>p.issue)}
            title={pending.length ? "Transcrever agora" : "Adicione arquivos primeiro"}
          >
            Transcrever agora {pending.length ? `(${pending.length})` : ""}
          </button>
        </div>
      </div>

      {/* dropzone */}
      <div
        className="up-drop"
        onDragOver={(e)=>{e.preventDefault(); e.currentTarget.classList.add("drag");}}
        onDragLeave={(e)=>{e.preventDefault(); e.currentTarget.classList.remove("drag");}}
        onDrop={(e)=>{e.currentTarget.classList.remove("drag"); onDrop(e);}}
        role="button"
        tabIndex={0}
        onKeyDown={(e)=>{ if(e.key==='Enter' || e.key===' ') choose(); }}
        aria-label="Arraste arquivos ou pressione Enter para selecionar"
      >
        Arraste e solte aqui
      </div>

      <div className="up-actions">
        <button className="up-btn" onClick={choose}>Selecionar arquivos</button>
        <input
          ref={inputRef}
          type="file"
          accept="audio/*,.ogg,.opus"
          multiple
          className="up-hidden"
          onChange={onChangeInput}
        />
        {!!pending.length && (
          <button className="up-btn up-btn-ghost" onClick={clearAll} title="Limpar seleção">
            Limpar seleção
          </button>
        )}
      </div>

      {/* lista de pré-envio */}
      <div className="up-list-wrap">
        {pending.length === 0 ? (
          <p className="up-empty">Nenhum arquivo selecionado ainda.</p>
        ) : (
          <>
            <div className="up-list-meta">
              <span>{pending.length} arquivos</span>
              <span>·</span>
              <span>{fmt(summary.bytes)}</span>
              {summary.invalid ? <span className="up-tag-err">{summary.invalid} inválido(s)</span> : null}
            </div>

            <ul className="up-list" aria-label="Arquivos selecionados">
              {pending.map(item => (
                <li key={item.id} className={`up-li ${item.issue ? "is-invalid" : ""}`}>
                  <div className="up-li-main">
                    <span className="up-li-name" title={item.name}>{item.name}</span>
                    <span className="up-li-size">{fmt(item.size)}</span>
                  </div>
                  <div className="up-li-side">
                    {item.issue && <span className="up-li-issue">{item.issue}</span>}
                    <button className="up-li-remove" onClick={()=>removeOne(item.id)} aria-label={`Remover ${item.name}`}>Remover</button>
                  </div>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>

      {/* avisos */}
      {warn && (
        <div className="up-warn" role="alert">
          {warn.split("\n").map((line, i)=> <div key={i}>{line}</div>)}
        </div>
      )}
    </section>
  );
}
