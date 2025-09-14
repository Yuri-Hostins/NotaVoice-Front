// Base da API vem do ambiente (CRA expõe REACT_APP_* no front):
const RAW_BASE = process.env.REACT_APP_API_BASE || "";
export const API_BASE = RAW_BASE.replace(/\/$/, ""); // remove barra final

// Util: timeout com AbortController
function withTimeout(promise, ms = 120000) { // 120s p/ áudios maiores
    const controller = new AbortController();
    const t = setTimeout(() => controller.abort(), ms);
    return {
        run: (init) => {
            const req = promise(controller.signal, init);
            return req.finally(() => clearTimeout(t));
        },
        signal: controller.signal
    };
}

// Util: checar resposta e extrair mensagem de erro
async function handleResponse(r) {
    if (!r.ok) {
        let msg = "Erro na API";
        try { msg = await r.text(); } catch { }
        throw new Error(msg || `${r.status} ${r.statusText}`);
    }
    return r.json();
}

/**
 * Transcreve UM arquivo (padrão recomendado)
 * @param {File|Blob} file
 * @returns {Promise<{ text: string }>}
 */
export async function transcribeOne(file) {
    if (!API_BASE) throw new Error("API_BASE não configurado. Defina REACT_APP_API_BASE no ambiente.");
    const fd = new FormData();
    // nome amigável; se vier Blob sem name, cria um default
    const name = file.name || "audio.webm";
    fd.append("file", file, name);

    const req = (signal) => fetch(`${API_BASE}/api/transcribe`, {
        method: "POST",
        body: fd,
        signal
    });

    const { run } = withTimeout(req, 120000);
    const res = await run();
    return handleResponse(res); // { text }
}

/**
 * (Opcional) Transcreve VÁRIOS arquivos em uma única chamada.
 * Precisa do endpoint /api/transcribe-many no backend.
 * @param {File[]} files
 * @returns {Promise<{ results: {name:string, text:string}[] }>}
 */
export async function transcribeMany(files) {
    if (!API_BASE) throw new Error("API_BASE não configurado. Defina REACT_APP_API_BASE.");
    const fd = new FormData();
    files.forEach(f => fd.append("files", f, f.name || "audio.webm"));

    const req = (signal) => fetch(`${API_BASE}/api/transcribe-many`, {
        method: "POST",
        body: fd,
        signal
    });

    const { run } = withTimeout(req, 180000);
    const res = await run();
    return handleResponse(res); // { results: [{name,text}] }
}
