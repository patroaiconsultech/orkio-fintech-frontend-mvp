import { apiFetch, submitEnterpriseLead } from "../ui/api.js";

const STORAGE_KEY = "orkio_fintech_leads_v1";

function nowIso() {
  return new Date().toISOString();
}

function safeJsonParse(value, fallback) {
  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
}

export const FINTECH_PIPELINE = [
  { id: "new", label: "Novo lead" },
  { id: "pre_analysis", label: "Pré-análise" },
  { id: "documents", label: "Documentos" },
  { id: "risk", label: "Risco" },
  { id: "structuring", label: "Estruturação" },
  { id: "partner_sent", label: "Enviado ao parceiro" },
  { id: "negotiation", label: "Negociação" },
  { id: "done", label: "Concluído" },
];

export function makeFintechLeadId() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return `finlead_${crypto.randomUUID()}`;
  }
  return `finlead_${Date.now()}_${Math.random().toString(16).slice(2)}`;
}

export function readFintechLeads() {
  if (typeof localStorage === "undefined") return [];
  const raw = localStorage.getItem(STORAGE_KEY);
  const data = safeJsonParse(raw || "[]", []);
  return Array.isArray(data) ? data : [];
}

export function writeFintechLeads(leads) {
  if (typeof localStorage === "undefined") return [];
  const normalized = Array.isArray(leads) ? leads : [];
  localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
  return normalized;
}

export function upsertLocalFintechLead(lead) {
  const leads = readFintechLeads();
  const nextLead = {
    id: lead.id || makeFintechLeadId(),
    status: lead.status || "new",
    source: lead.source || "fintech_frontend_mvp",
    created_at: lead.created_at || nowIso(),
    updated_at: nowIso(),
    ...lead,
  };

  const idx = leads.findIndex((item) => item.id === nextLead.id);
  if (idx >= 0) {
    leads[idx] = { ...leads[idx], ...nextLead };
  } else {
    leads.unshift(nextLead);
  }
  writeFintechLeads(leads);
  return nextLead;
}

export function updateFintechLeadStatus(id, status) {
  const leads = readFintechLeads();
  const found = leads.find((item) => item.id === id);
  if (!found) return null;
  return upsertLocalFintechLead({ ...found, status, updated_at: nowIso() });
}

export async function saveFintechLead(payload = {}, opts = {}) {
  const lead = upsertLocalFintechLead({
    ...payload,
    id: payload.id || makeFintechLeadId(),
    status: payload.status || "pre_analysis",
    product: payload.product || "Crédito estruturado / home equity",
  });

  try {
    const response = await submitEnterpriseLead(
      {
        ...lead,
        source: "fintech_credit_pre_analysis",
        interest_type: "fintech_credit_operation",
        message: buildLeadSummary(lead),
      },
      { ...opts, skipAuthRedirect: true }
    );

    const syncedLead = upsertLocalFintechLead({
      ...lead,
      backend_synced: true,
      backend_response: response?.data || response || null,
    });

    return { ok: true, synced: true, lead: syncedLead };
  } catch (err) {
    const fallbackLead = upsertLocalFintechLead({
      ...lead,
      backend_synced: false,
      sync_error: err?.message || "Lead salvo localmente; sincronização pendente.",
    });

    return { ok: true, synced: false, lead: fallbackLead };
  }
}

export async function tryFetchFintechOperations(opts = {}) {
  try {
    const res = await apiFetch("/api/fintech/operations", {
      method: "GET",
      skipAuthRedirect: true,
      ...opts,
    });
    const data = res?.data || res;
    if (Array.isArray(data)) return data;
    if (Array.isArray(data?.items)) return data.items;
    return readFintechLeads();
  } catch {
    return readFintechLeads();
  }
}

export function buildLeadSummary(lead = {}) {
  const amount = lead.amount ? `Valor desejado: ${lead.amount}.` : "";
  const guarantee = lead.guarantee ? `Garantia: ${lead.guarantee}.` : "";
  const purpose = lead.purpose ? `Finalidade: ${lead.purpose}.` : "";
  const profile = lead.profile ? `Perfil: ${lead.profile}.` : "";
  const city = lead.city ? `Localização: ${lead.city}.` : "";
  return [
    "Pré-análise fintech PatroAI/Fintegra.",
    profile,
    amount,
    guarantee,
    purpose,
    city,
  ].filter(Boolean).join(" ");
}

export function buildFintechAgentPrompt({ lead, message }) {
  const summary = buildLeadSummary(lead || {});
  return [
    "Você é o Agente de Originação e Estruturação da vertical fintech PatroAI/Fintegra.",
    "Atue com clareza, compliance, prudência e foco em crédito estruturado/home equity.",
    "Não prometa aprovação de crédito. Solicite documentos e dados faltantes de forma objetiva.",
    "Responda em português brasileiro, com tom profissional, direto e acolhedor.",
    summary ? `Contexto da operação: ${summary}` : "",
    `Mensagem do usuário: ${message || "Faça uma leitura inicial da operação."}`,
  ].filter(Boolean).join("\n\n");
}
