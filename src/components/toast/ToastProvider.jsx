import React, { createContext, useCallback, useContext, useMemo, useRef, useState } from "react";
import "../../styles/toast/toast.css";

const ToastCtx = createContext(null);

export function ToastProvider({ children, max = 5, defaultDuration = 3500 }) {
  const [toasts, setToasts] = useState([]); // {id,type,msg,ttl}
  const idRef = useRef(0);

  const remove = useCallback((id) => {
    setToasts((list) => list.filter(t => t.id !== id));
  }, []);

  const push = useCallback((type, msg, opts = {}) => {
    const id = ++idRef.current;
    const ttl = opts.duration ?? defaultDuration;
    setToasts((list) => {
      const next = [...list, { id, type, msg, ttl }];
      return next.slice(-max);
    });
    if (ttl > 0) setTimeout(() => remove(id), ttl);
    return id;
  }, [defaultDuration, max, remove]);

  const api = useMemo(() => ({
    show: (msg, opts) => push("info", msg, opts),
    success: (msg, opts) => push("success", msg, opts),
    error: (msg, opts) => push("error", msg, opts),
    warning: (msg, opts) => push("warning", msg, opts),
    remove,
  }), [push, remove]);

  return (
    <ToastCtx.Provider value={api}>
      {children}
      <div className="toasts" role="region" aria-live="polite" aria-atomic="false">
        {toasts.map(t => (
          <div key={t.id} className={`toast ${t.type}`}>
            <div className="toast__icon" aria-hidden>
              {t.type === "success" ? "✅" : t.type === "error" ? "⚠️" : t.type === "warning" ? "⚠️" : "ℹ️"}
            </div>
            <div className="toast__msg">{t.msg}</div>
            <button className="toast__close" aria-label="Fechar" onClick={() => remove(t.id)}>×</button>
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastCtx);
  if (!ctx) throw new Error("useToast precisa estar dentro de <ToastProvider>");
  return ctx;
}
