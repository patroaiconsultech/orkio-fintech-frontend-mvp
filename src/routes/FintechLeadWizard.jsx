import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { saveFintechLead } from "../lib/fintechApi.js";

const initialState = {
  name: "",
  email: "",
  phone: "",
  profile: "Pessoa jurídica",
  company: "",
  amount: "",
  guarantee: "",
  purpose: "",
  city: "",
  notes: "",
};

function Field({ label, children }) {
  return (
    <label style={{ display: "grid", gap: 8, color: "#cbd5e1", fontSize: 13 }}>
      {label}
      {children}
    </label>
  );
}

const inputStyle = {
  width: "100%",
  boxSizing: "border-box",
  borderRadius: 14,
  border: "1px solid rgba(148,163,184,.24)",
  background: "rgba(2,6,23,.76)",
  color: "#f8fafc",
  padding: "13px 14px",
  outline: "none",
};

export default function FintechLeadWizard() {
  const [form, setForm] = useState(initialState);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const setField = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (!form.name.trim() || !form.email.trim()) {
      setError("Informe nome e e-mail para iniciar a pré-análise.");
      return;
    }

    setSaving(true);
    const result = await saveFintechLead(form);
    setSaving(false);

    if (result?.lead?.id) {
      navigate(`/fintech/app?lead_id=${encodeURIComponent(result.lead.id)}`);
      return;
    }

    setError("Não foi possível criar o lead agora.");
  }

  return (
    <main style={{
      minHeight: "100vh",
      background: "linear-gradient(135deg, #020617 0%, #0f172a 100%)",
      color: "#f8fafc",
      fontFamily: "Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif",
      padding: 20,
    }}>
      <section style={{ maxWidth: 980, margin: "0 auto", padding: "32px 0 80px" }}>
        <Link to="/fintech" style={{ color: "#fde68a", textDecoration: "none", fontWeight: 800 }}>
          ← Voltar para fintech
        </Link>

        <div style={{ margin: "34px 0 24px" }}>
          <p style={{ color: "#fde68a", letterSpacing: ".14em", textTransform: "uppercase", fontSize: 12, fontWeight: 800 }}>
            pré-análise
          </p>
          <h1 style={{ margin: "10px 0 12px", fontSize: "clamp(34px, 6vw, 58px)", letterSpacing: "-.05em" }}>
            Criar lead de crédito
          </h1>
          <p style={{ color: "#cbd5e1", lineHeight: 1.7, maxWidth: 720 }}>
            Esta tela coleta os dados mínimos para acionar a esteira fintech. A aprovação
            não é prometida; o objetivo é organizar informações para análise e estruturação.
          </p>
        </div>

        <form onSubmit={handleSubmit} style={{
          border: "1px solid rgba(148,163,184,.18)",
          background: "rgba(15,23,42,.72)",
          borderRadius: 28,
          padding: 24,
          display: "grid",
          gap: 18,
          boxShadow: "0 30px 100px rgba(0,0,0,.28)",
        }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 16 }}>
            <Field label="Nome do responsável">
              <input style={inputStyle} value={form.name} onChange={(e) => setField("name", e.target.value)} />
            </Field>
            <Field label="E-mail">
              <input style={inputStyle} type="email" value={form.email} onChange={(e) => setField("email", e.target.value)} />
            </Field>
            <Field label="Telefone / WhatsApp">
              <input style={inputStyle} value={form.phone} onChange={(e) => setField("phone", e.target.value)} />
            </Field>
            <Field label="Perfil">
              <select style={inputStyle} value={form.profile} onChange={(e) => setField("profile", e.target.value)}>
                <option>Pessoa jurídica</option>
                <option>Pessoa física</option>
                <option>Operador / parceiro</option>
                <option>Instituição financeira</option>
              </select>
            </Field>
            <Field label="Empresa">
              <input style={inputStyle} value={form.company} onChange={(e) => setField("company", e.target.value)} />
            </Field>
            <Field label="Valor desejado">
              <input style={inputStyle} placeholder="Ex.: R$ 1.500.000" value={form.amount} onChange={(e) => setField("amount", e.target.value)} />
            </Field>
            <Field label="Garantia disponível">
              <input style={inputStyle} placeholder="Ex.: imóvel urbano, recebíveis, aval..." value={form.guarantee} onChange={(e) => setField("guarantee", e.target.value)} />
            </Field>
            <Field label="Cidade / UF">
              <input style={inputStyle} placeholder="Ex.: Porto Alegre / RS" value={form.city} onChange={(e) => setField("city", e.target.value)} />
            </Field>
          </div>

          <Field label="Finalidade da operação">
            <textarea style={{ ...inputStyle, minHeight: 92, resize: "vertical" }} value={form.purpose} onChange={(e) => setField("purpose", e.target.value)} />
          </Field>

          <Field label="Observações iniciais">
            <textarea style={{ ...inputStyle, minHeight: 92, resize: "vertical" }} value={form.notes} onChange={(e) => setField("notes", e.target.value)} />
          </Field>

          {error && <div style={{ color: "#fecaca", background: "rgba(239,68,68,.12)", borderRadius: 14, padding: 12 }}>{error}</div>}

          <button type="submit" disabled={saving} style={{
            border: 0,
            borderRadius: 16,
            padding: "15px 18px",
            background: saving ? "#a3a3a3" : "#facc15",
            color: "#020617",
            fontWeight: 950,
            cursor: saving ? "not-allowed" : "pointer",
          }}>
            {saving ? "Salvando..." : "Enviar para pré-análise →"}
          </button>
        </form>
      </section>
    </main>
  );
}
