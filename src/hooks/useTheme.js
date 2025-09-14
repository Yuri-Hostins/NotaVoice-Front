import { useEffect, useState } from "react";

const KEY = "theme"; // localStorage key: "light" | "dark"

function getInitialTheme() {
  // 1) localStorage
  const saved = typeof window !== "undefined" ? localStorage.getItem(KEY) : null;
  if (saved === "light" || saved === "dark") return saved;

  // 2) preferência do sistema (fallback)
  if (typeof window !== "undefined" && window.matchMedia) {
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }
  return "light";
}

export default function useTheme() {
  const [theme, setTheme] = useState(getInitialTheme);

  // aplicar no <html data-theme="..."> e salvar no storage
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    try { localStorage.setItem(KEY, theme); } catch {}
  }, [theme]);

  // atualizar se o usuário mudar o tema do SO enquanto navega
  useEffect(() => {
    const mq = window.matchMedia?.("(prefers-color-scheme: dark)");
    if (!mq) return;
    const handler = (e) => {
      const stored = localStorage.getItem(KEY);
      if (!stored) { // só respeita SO se o usuário não tiver escolhido manualmente
        setTheme(e.matches ? "dark" : "light");
      }
    };
    mq.addEventListener?.("change", handler);
    return () => mq.removeEventListener?.("change", handler);
  }, []);

  const toggle = () => setTheme((t) => (t === "light" ? "dark" : "light"));

  return { theme, setTheme, toggle };
}
