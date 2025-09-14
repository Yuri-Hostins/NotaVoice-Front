import React from "react";
import "../../styles/layout/Footer.css";

export default function Footer({
  projectName = "Notavoice",
  developedYear = 2025,
  developer = "Yuri Hostins Raimundo"
}) {
  const current = new Date().getFullYear();
  const yearLabel = current === developedYear ? `${current}` : `${developedYear}–${current}`;

  return (
    <footer className="ft">
      <div className="ft__inner">
        <span className="ft__project">{projectName}</span>
        <span className="ft__years">{yearLabel}</span>
        <span className="ft__by">Desenvolvido por <strong>{developer}</strong></span>
      </div>
    </footer>
  );
}
