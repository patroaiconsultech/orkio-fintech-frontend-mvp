import React from "react";

const agentTone = {
  origination: "Coleta dados, qualifica o lead e organiza a primeira leitura.",
  risk: "Analisa documentação, garantias, perfil e sinais de risco.",
  structuring: "Sugere produto, parceiro, taxa-alvo e modelo de operação.",
  relationship: "Acompanha pendências, próximos passos e handoff humano.",
};

export default function AgentCard({ type = "origination", title, active = false }) {
  return (
    <article style={{
      border: active ? "1px solid rgba(250,204,21,.85)" : "1px solid rgba(148,163,184,.22)",
      background: active ? "rgba(250,204,21,.08)" : "rgba(15,23,42,.72)",
      borderRadius: 18,
      padding: 18,
      boxShadow: "0 18px 50px rgba(0,0,0,.22)",
    }}>
      <div style={{
        display: "flex",
        justifyContent: "space-between",
        gap: 12,
        alignItems: "center",
        marginBottom: 10,
      }}>
        <strong style={{ color: "#f8fafc", fontSize: 15 }}>{title}</strong>
        <span style={{
          color: active ? "#fde68a" : "#94a3b8",
          fontSize: 11,
          textTransform: "uppercase",
          letterSpacing: ".12em",
        }}>
          {active ? "ativo" : "standby"}
        </span>
      </div>
      <p style={{ color: "#cbd5e1", margin: 0, lineHeight: 1.55, fontSize: 13 }}>
        {agentTone[type] || agentTone.origination}
      </p>
    </article>
  );
}
