import React from "react";
import { FINTECH_PIPELINE, updateFintechLeadStatus } from "../../lib/fintechApi.js";

function Row({ label, value }) {
  return (
    <div style={{
      display: "grid",
      gridTemplateColumns: "130px 1fr",
      gap: 12,
      padding: "9px 0",
      borderBottom: "1px solid rgba(148,163,184,.12)",
    }}>
      <span style={{ color: "#94a3b8", fontSize: 12 }}>{label}</span>
      <strong style={{ color: "#e2e8f0", fontSize: 13, fontWeight: 650 }}>
        {value || "—"}
      </strong>
    </div>
  );
}

export default function OperationSummary({ lead, onChange }) {
  if (!lead) {
    return (
      <aside style={{
        border: "1px solid rgba(148,163,184,.18)",
        background: "rgba(15,23,42,.72)",
        borderRadius: 22,
        padding: 20,
        color: "#cbd5e1",
      }}>
        Selecione ou crie uma operação para iniciar a esteira.
      </aside>
    );
  }

  return (
    <aside style={{
      border: "1px solid rgba(148,163,184,.18)",
      background: "rgba(15,23,42,.72)",
      borderRadius: 22,
      padding: 20,
      boxShadow: "0 22px 70px rgba(0,0,0,.25)",
    }}>
      <div style={{ marginBottom: 14 }}>
        <div style={{ color: "#fde68a", fontSize: 11, letterSpacing: ".14em", textTransform: "uppercase" }}>
          operação em análise
        </div>
        <h2 style={{ color: "#f8fafc", margin: "6px 0 0", fontSize: 22 }}>
          {lead.name || lead.company || "Lead fintech"}
        </h2>
      </div>

      <Row label="Perfil" value={lead.profile} />
      <Row label="Produto" value={lead.product} />
      <Row label="Valor" value={lead.amount} />
      <Row label="Garantia" value={lead.guarantee} />
      <Row label="Finalidade" value={lead.purpose} />
      <Row label="Localização" value={lead.city} />
      <Row label="Sincronização" value={lead.backend_synced ? "enviado ao backend" : "salvo localmente"} />

      <label style={{ display: "grid", gap: 8, marginTop: 16, color: "#94a3b8", fontSize: 12 }}>
        Status da esteira
        <select
          value={lead.status || "new"}
          onChange={(event) => {
            const updated = updateFintechLeadStatus(lead.id, event.target.value);
            onChange?.(updated);
          }}
          style={{
            width: "100%",
            borderRadius: 12,
            border: "1px solid rgba(148,163,184,.24)",
            background: "#020617",
            color: "#e2e8f0",
            padding: "11px 12px",
          }}
        >
          {FINTECH_PIPELINE.map((step) => (
            <option key={step.id} value={step.id}>{step.label}</option>
          ))}
        </select>
      </label>
    </aside>
  );
}
