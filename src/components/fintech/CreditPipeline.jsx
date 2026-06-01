import React from "react";
import { FINTECH_PIPELINE } from "../../lib/fintechApi.js";

function countByStatus(leads, status) {
  return (leads || []).filter((lead) => (lead.status || "new") === status).length;
}

export default function CreditPipeline({
  leads = [],
  selectedId = null,
  onSelectLead,
  onSelectStatus,
}) {
  return (
    <section style={{
      display: "grid",
      gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))",
      gap: 12,
    }}>
      {FINTECH_PIPELINE.map((step) => {
        const stepLeads = leads.filter((lead) => (lead.status || "new") === step.id);
        const count = countByStatus(leads, step.id);
        return (
          <div
            key={step.id}
            onClick={() => onSelectStatus?.(step.id)}
            style={{
              border: "1px solid rgba(148,163,184,.18)",
              borderRadius: 18,
              padding: 14,
              background: "rgba(2,6,23,.74)",
              minHeight: 128,
              cursor: "pointer",
            }}
          >
            <div style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: 10,
              marginBottom: 10,
            }}>
              <strong style={{ color: "#f8fafc", fontSize: 13 }}>{step.label}</strong>
              <span style={{
                minWidth: 26,
                textAlign: "center",
                borderRadius: 999,
                padding: "3px 8px",
                background: count ? "rgba(250,204,21,.16)" : "rgba(148,163,184,.12)",
                color: count ? "#fde68a" : "#94a3b8",
                fontSize: 12,
              }}>
                {count}
              </span>
            </div>

            <div style={{ display: "grid", gap: 8 }}>
              {stepLeads.slice(0, 2).map((lead) => (
                <button
                  key={lead.id}
                  type="button"
                  onClick={(event) => {
                    event.stopPropagation();
                    onSelectLead?.(lead);
                  }}
                  style={{
                    textAlign: "left",
                    border: selectedId === lead.id
                      ? "1px solid rgba(250,204,21,.75)"
                      : "1px solid rgba(148,163,184,.16)",
                    background: selectedId === lead.id
                      ? "rgba(250,204,21,.10)"
                      : "rgba(15,23,42,.82)",
                    borderRadius: 12,
                    padding: 10,
                    color: "#e2e8f0",
                    cursor: "pointer",
                  }}
                >
                  <div style={{ fontWeight: 700, fontSize: 12 }}>
                    {lead.name || lead.company || "Operação sem nome"}
                  </div>
                  <div style={{ color: "#94a3b8", fontSize: 11, marginTop: 3 }}>
                    {lead.amount || "valor a informar"}
                  </div>
                </button>
              ))}
              {stepLeads.length > 2 && (
                <span style={{ color: "#64748b", fontSize: 11 }}>
                  +{stepLeads.length - 2} operação(ões)
                </span>
              )}
            </div>
          </div>
        );
      })}
    </section>
  );
}
