import React from "react";
import { Link } from "react-router-dom";

const cards = [
  ["Originação inteligente", "Coleta dados, qualifica leads e reduz fricção no início da operação."],
  ["Risco assistido por IA", "Organiza documentos, garantias e sinais de risco para leitura mais rápida."],
  ["Estruturação de crédito", "Apoia home equity, operações estruturadas e distribuição para parceiros."],
  ["Governança nativa", "Fluxo preparado para compliance, consentimento, rastreabilidade e handoff humano."],
];

export default function FintechLanding() {
  return (
    <main style={{
      minHeight: "100vh",
      background: "radial-gradient(circle at top left, rgba(250,204,21,.18), transparent 34%), linear-gradient(135deg, #020617 0%, #0f172a 45%, #111827 100%)",
      color: "#f8fafc",
      fontFamily: "Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif",
    }}>
      <header style={{
        maxWidth: 1180,
        margin: "0 auto",
        padding: "24px 20px",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        gap: 18,
      }}>
        <Link to="/" style={{ color: "#f8fafc", textDecoration: "none", fontWeight: 800 }}>
          PatroAI · Fintegra
        </Link>
        <nav style={{ display: "flex", gap: 12, alignItems: "center" }}>
          <Link to="/auth" style={{ color: "#cbd5e1", textDecoration: "none", fontSize: 14 }}>Login</Link>
          <Link to="/fintech/onboarding" style={{
            color: "#020617",
            background: "#fde68a",
            textDecoration: "none",
            fontWeight: 800,
            borderRadius: 999,
            padding: "10px 16px",
            fontSize: 14,
          }}>
            Iniciar pré-análise
          </Link>
        </nav>
      </header>

      <section style={{
        maxWidth: 1180,
        margin: "0 auto",
        padding: "72px 20px 46px",
        display: "grid",
        gridTemplateColumns: "minmax(0, 1.05fr) minmax(320px, .95fr)",
        gap: 34,
        alignItems: "center",
      }}>
        <div>
          <p style={{ color: "#fde68a", letterSpacing: ".16em", textTransform: "uppercase", fontSize: 12, fontWeight: 800 }}>
            crédito estruturado · home equity · IA operacional
          </p>
          <h1 style={{
            fontSize: "clamp(42px, 7vw, 78px)",
            lineHeight: .95,
            margin: "14px 0 22px",
            letterSpacing: "-.06em",
          }}>
            Fintech de originação inteligente, criada sobre o motor Orkio.
          </h1>
          <p style={{ color: "#cbd5e1", fontSize: 18, lineHeight: 1.7, maxWidth: 720 }}>
            Uma vertical financeira para conectar clientes, operadores, fundos e instituições
            com agentes especializados em originação, risco, estruturação e relacionamento.
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 28 }}>
            <Link to="/fintech/onboarding" style={{
              color: "#020617",
              background: "#facc15",
              textDecoration: "none",
              fontWeight: 900,
              borderRadius: 16,
              padding: "14px 18px",
            }}>
              Criar lead de crédito →
            </Link>
            <Link to="/fintech/app" style={{
              color: "#e2e8f0",
              border: "1px solid rgba(226,232,240,.2)",
              textDecoration: "none",
              fontWeight: 800,
              borderRadius: 16,
              padding: "14px 18px",
              background: "rgba(15,23,42,.55)",
            }}>
              Ver console fintech
            </Link>
          </div>
        </div>

        <aside style={{
          border: "1px solid rgba(250,204,21,.25)",
          background: "rgba(15,23,42,.72)",
          borderRadius: 28,
          padding: 24,
          boxShadow: "0 30px 100px rgba(0,0,0,.35)",
        }}>
          <div style={{ color: "#94a3b8", fontSize: 13, marginBottom: 10 }}>Esteira MVP</div>
          {["Lead", "Pré-análise", "Documentos", "Risco", "Estruturação", "Parceiro"].map((item, index) => (
            <div key={item} style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              padding: "13px 0",
              borderTop: index ? "1px solid rgba(148,163,184,.14)" : "none",
            }}>
              <span style={{
                width: 30,
                height: 30,
                display: "grid",
                placeItems: "center",
                borderRadius: 999,
                background: index < 2 ? "rgba(250,204,21,.18)" : "rgba(148,163,184,.12)",
                color: index < 2 ? "#fde68a" : "#94a3b8",
                fontWeight: 900,
                fontSize: 12,
              }}>
                {index + 1}
              </span>
              <strong>{item}</strong>
            </div>
          ))}
        </aside>
      </section>

      <section style={{
        maxWidth: 1180,
        margin: "0 auto",
        padding: "20px 20px 80px",
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))",
        gap: 16,
      }}>
        {cards.map(([title, text]) => (
          <article key={title} style={{
            border: "1px solid rgba(148,163,184,.18)",
            background: "rgba(2,6,23,.58)",
            borderRadius: 22,
            padding: 22,
          }}>
            <h2 style={{ margin: "0 0 10px", fontSize: 18 }}>{title}</h2>
            <p style={{ margin: 0, color: "#cbd5e1", lineHeight: 1.6 }}>{text}</p>
          </article>
        ))}
      </section>
    </main>
  );
}
