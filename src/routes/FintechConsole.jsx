import React, { useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { chatStream } from "../ui/api.js";
import { getTenant, getToken } from "../lib/auth.js";
import CreditPipeline from "../components/fintech/CreditPipeline.jsx";
import AgentCard from "../components/fintech/AgentCard.jsx";
import OperationSummary from "../components/fintech/OperationSummary.jsx";
import {
  buildFintechAgentPrompt,
  readFintechLeads,
  tryFetchFintechOperations,
  upsertLocalFintechLead,
} from "../lib/fintechApi.js";

async function readSseResponse(response, onDelta) {
  const reader = response?.body?.getReader?.();
  if (!reader) return "";

  const decoder = new TextDecoder();
  let buffer = "";
  let fullText = "";

  const flush = (block) => {
    const lines = String(block || "").split(/\r?\n/).filter(Boolean);
    let eventName = "message";
    const dataLines = [];

    for (const line of lines) {
      if (line.startsWith("event:")) eventName = line.slice(6).trim();
      if (line.startsWith("data:")) dataLines.push(line.slice(5).trim());
    }

    if (!dataLines.length) return false;

    let payload = {};
    try {
      payload = JSON.parse(dataLines.join("\n"));
    } catch {
      payload = { raw: dataLines.join("\n") };
    }

    if (eventName === "chunk" || eventName === "agent_chunk") {
      const delta = String(payload.delta ?? payload.content ?? payload.text ?? "");
      if (delta) {
        fullText += delta;
        onDelta?.(fullText);
      }
    }

    if (eventName === "error") {
      const msg = payload?.message || payload?.detail || payload?.error;
      if (msg && !fullText) {
        fullText = `Não consegui concluir a análise agora. ${msg}`;
        onDelta?.(fullText);
      }
    }

    return eventName === "done";
  };

  while (true) {
    const { value, done } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const parts = buffer.split(/\r?\n\r?\n/);
    buffer = parts.pop() || "";

    for (const part of parts) {
      if (flush(part)) return fullText;
    }
  }

  if (buffer.trim()) flush(buffer);
  return fullText;
}

function seedDemoLeadIfEmpty() {
  const existing = readFintechLeads();
  if (existing.length) return existing;

  const lead = upsertLocalFintechLead({
    name: "Operação demonstrativa",
    company: "Cliente exemplo",
    email: "demo@patroai.com",
    profile: "Pessoa jurídica",
    amount: "R$ 1.500.000",
    guarantee: "Imóvel urbano",
    purpose: "Capital de giro estruturado",
    city: "Porto Alegre / RS",
    status: "pre_analysis",
    product: "Crédito estruturado / home equity",
    backend_synced: false,
  });

  return [lead];
}

export default function FintechConsole() {
  const [params] = useSearchParams();
  const [leads, setLeads] = useState(() => seedDemoLeadIfEmpty());
  const [selectedLead, setSelectedLead] = useState(null);
  const [message, setMessage] = useState("Faça uma leitura inicial desta operação e indique os próximos dados necessários.");
  const [answer, setAnswer] = useState("");
  const [running, setRunning] = useState(false);
  const abortRef = useRef(null);

  useEffect(() => {
    let alive = true;
    tryFetchFintechOperations().then((items) => {
      if (!alive) return;
      const merged = Array.isArray(items) && items.length ? items : seedDemoLeadIfEmpty();
      setLeads(merged);

      const requested = params.get("lead_id");
      const match = merged.find((item) => item.id === requested) || merged[0] || null;
      setSelectedLead(match);
    });
    return () => {
      alive = false;
      abortRef.current?.abort?.();
    };
  }, [params]);

  const activeAgents = useMemo(() => {
    const status = selectedLead?.status || "new";
    return {
      origination: ["new", "pre_analysis", "documents"].includes(status),
      risk: ["risk"].includes(status),
      structuring: ["structuring", "partner_sent", "negotiation"].includes(status),
      relationship: ["partner_sent", "negotiation", "done"].includes(status),
    };
  }, [selectedLead]);

  async function runAgentAnalysis(event) {
    event.preventDefault();
    if (!selectedLead || !message.trim() || running) return;

    setRunning(true);
    setAnswer("");
    abortRef.current?.abort?.();
    abortRef.current = new AbortController();

    try {
      const prompt = buildFintechAgentPrompt({ lead: selectedLead, message });
      const response = await chatStream({
        token: getToken(),
        org: getTenant(),
        tenant: getTenant(),
        message: prompt,
        visible_agent: "Fintegra Capital",
        target_agent_slug: "fintech-origination",
        trace_id: `fintech_${Date.now()}`,
        signal: abortRef.current.signal,
      });

      const finalText = await readSseResponse(response, setAnswer);
      if (!finalText) {
        setAnswer("A esteira foi acionada, mas não houve resposta útil. Verifique logs do stream e tente novamente.");
      }
    } catch (err) {
      setAnswer(
        err?.status === 401
          ? "Faça login para usar o agente da operação."
          : `Não consegui acionar o agente agora. ${err?.message || ""}`.trim()
      );
    } finally {
      setRunning(false);
    }
  }

  function handleLeadChange(updated) {
    if (!updated) return;
    const next = readFintechLeads();
    setLeads(next);
    setSelectedLead(updated);
  }

  return (
    <main style={{
      minHeight: "100vh",
      background: "linear-gradient(135deg, #020617 0%, #0f172a 100%)",
      color: "#f8fafc",
      fontFamily: "Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif",
      padding: 20,
    }}>
      <section style={{ maxWidth: 1320, margin: "0 auto", padding: "24px 0 80px" }}>
        <header style={{ display: "flex", justifyContent: "space-between", gap: 16, alignItems: "center", marginBottom: 24 }}>
          <div>
            <Link to="/fintech" style={{ color: "#fde68a", textDecoration: "none", fontWeight: 800 }}>← Fintech</Link>
            <h1 style={{ margin: "10px 0 0", fontSize: "clamp(30px, 5vw, 52px)", letterSpacing: "-.05em" }}>
              Console Fintegra
            </h1>
            <p style={{ color: "#94a3b8", margin: "8px 0 0" }}>
              Esteira de originação, análise e estruturação conectada ao motor Orkio.
            </p>
          </div>
          <Link to="/fintech/onboarding" style={{
            color: "#020617",
            background: "#facc15",
            textDecoration: "none",
            borderRadius: 16,
            padding: "13px 16px",
            fontWeight: 950,
          }}>
            Novo lead
          </Link>
        </header>

        <CreditPipeline
          leads={leads}
          selectedId={selectedLead?.id}
          onSelectLead={setSelectedLead}
        />

        <div style={{
          display: "grid",
          gridTemplateColumns: "minmax(280px, 380px) minmax(0, 1fr)",
          gap: 18,
          marginTop: 18,
          alignItems: "start",
        }}>
          <OperationSummary lead={selectedLead} onChange={handleLeadChange} />

          <section style={{ display: "grid", gap: 18 }}>
            <div style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
              gap: 12,
            }}>
              <AgentCard type="origination" title="Agente de Originação" active={activeAgents.origination} />
              <AgentCard type="risk" title="Agente de Risco" active={activeAgents.risk} />
              <AgentCard type="structuring" title="Agente de Estruturação" active={activeAgents.structuring} />
              <AgentCard type="relationship" title="Agente de Relacionamento" active={activeAgents.relationship} />
            </div>

            <form onSubmit={runAgentAnalysis} style={{
              border: "1px solid rgba(148,163,184,.18)",
              background: "rgba(15,23,42,.72)",
              borderRadius: 24,
              padding: 20,
            }}>
              <label style={{ display: "grid", gap: 10, color: "#cbd5e1", fontSize: 13 }}>
                Comando para o agente fintech
                <textarea
                  value={message}
                  onChange={(event) => setMessage(event.target.value)}
                  style={{
                    width: "100%",
                    minHeight: 110,
                    boxSizing: "border-box",
                    borderRadius: 16,
                    border: "1px solid rgba(148,163,184,.24)",
                    background: "#020617",
                    color: "#f8fafc",
                    padding: 14,
                    resize: "vertical",
                  }}
                />
              </label>
              <button type="submit" disabled={running || !selectedLead} style={{
                marginTop: 14,
                border: 0,
                borderRadius: 16,
                padding: "13px 16px",
                background: running || !selectedLead ? "#71717a" : "#facc15",
                color: "#020617",
                fontWeight: 950,
                cursor: running || !selectedLead ? "not-allowed" : "pointer",
              }}>
                {running ? "Analisando..." : "Acionar agente"}
              </button>
            </form>

            <article style={{
              border: "1px solid rgba(148,163,184,.18)",
              background: "rgba(2,6,23,.72)",
              borderRadius: 24,
              padding: 20,
              minHeight: 180,
              whiteSpace: "pre-wrap",
              color: "#e2e8f0",
              lineHeight: 1.7,
            }}>
              {answer || "A resposta do agente aparecerá aqui. O stream usa /api/chat/stream quando houver sessão autenticada."}
            </article>
          </section>
        </div>
      </section>
    </main>
  );
}
