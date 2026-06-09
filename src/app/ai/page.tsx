"use client";
import { useState } from "react";
import { useAppStore } from "@/store/appStore";
import { AIInsight } from "@/lib/types";
import { Brain, Loader2, RefreshCw, AlertTriangle, Shield, TrendingUp, Lightbulb } from "lucide-react";
import { classifyAQI } from "@/lib/aqi";

export default function AIPage() {
  const { latest, history, weather, user, aiInsight, aiLoading, setAIInsight, setAILoading } = useAppStore();
  const [error, setError] = useState<string | null>(null);

  async function fetchInsight() {
    setAILoading(true);
    setError(null);
    try {
      const res = await fetch("/api/ai-insight", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          latest,
          history: history.slice(-10),
          weather,
          allergies: user?.allergies || [],
        }),
      });
      if (!res.ok) throw new Error("API error");
      const data: AIInsight = await res.json();
      setAIInsight(data);
    } catch {
      setError("Failed to fetch AI insights. Please try again.");
    } finally {
      setAILoading(false);
    }
  }

  const aqi = latest?.aqi_ppm || 0;
  const info = classifyAQI(aqi);

  // Pollen estimate
  const temp = latest?.temperature || 0;
  const hum  = latest?.humidity || 0;
  const wind = weather?.windSpeed || 0;
  let pollenScore = 0;
  if (temp > 15) pollenScore += 20;
  if (temp > 22) pollenScore += 20;
  if (hum < 60)  pollenScore += 20;
  if (wind > 10 && wind < 25) pollenScore += 20;
  if (hum < 45)  pollenScore += 20;
  const pollenLevel = pollenScore < 20 ? "Low" : pollenScore < 50 ? "Moderate" : pollenScore < 80 ? "High" : "Very High";
  const pollenColor = pollenScore < 20 ? "#10b981" : pollenScore < 50 ? "#f59e0b" : pollenScore < 80 ? "#f97316" : "#ef4444";

  // Allergy risk sections
  const allergies = user?.allergies || [];
  const allergyRisks = allergies.map(a => {
    if (a === "Asthma" && aqi > 50)    return { name: a, risk: "Elevated — AQI above safe threshold",       color: "#f97316" };
    if (a === "Rhinitis" && hum > 65)   return { name: a, risk: "Moderate — high humidity may worsen symptoms", color: "#f59e0b" };
    if (a === "Dust Allergy" && latest?.pm10 && latest.pm10 > 50) return { name: a, risk: "High — elevated PM10 detected", color: "#ef4444" };
    if (a === "Pollen" && pollenScore > 50) return { name: a, risk: "High — pollen conditions unfavorable",    color: "#ef4444" };
    return { name: a, risk: "Low — conditions are safe",                                                      color: "#10b981" };
  });

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>

      {/* Header card */}
      <div className="glass glow-border-purple" style={{ padding: "24px", display: "flex", alignItems: "center", gap: "20px" }}>
        <div style={{
          width: "56px", height: "56px", borderRadius: "14px",
          background: "linear-gradient(135deg, #818cf8, #38bdf8)",
          display: "grid", placeItems: "center", flexShrink: 0,
          boxShadow: "0 0 24px rgba(129,140,248,0.3)",
        }}>
          <Brain size={26} color="#fff" />
        </div>
        <div>
          <h2 style={{ fontSize: "1.2rem", fontWeight: 800, marginBottom: "4px" }}>
            <span className="grad-text">AI Health Intelligence</span>
          </h2>
          <p style={{ fontSize: "0.82rem", color: "var(--muted)", lineHeight: 1.5 }}>
            Gemini-powered analysis of your sensor data — personalized health advice, trend predictions, and allergy risk assessment.
          </p>
        </div>
        <button
          onClick={fetchInsight}
          disabled={aiLoading || !latest}
          style={{
            marginLeft: "auto",
            display: "flex", alignItems: "center", gap: "7px",
            background: "linear-gradient(135deg, rgba(129,140,248,0.2), rgba(56,189,248,0.2))",
            border: "1px solid rgba(129,140,248,0.3)",
            borderRadius: "10px", padding: "10px 18px",
            color: "var(--accent2)", fontSize: "0.82rem", fontWeight: 600,
            cursor: aiLoading || !latest ? "not-allowed" : "pointer",
            opacity: aiLoading || !latest ? 0.6 : 1,
            flexShrink: 0,
            transition: "all 0.15s",
          }}
        >
          {aiLoading ? <Loader2 size={14} className="animate-spin" style={{ animation: "spin-slow 1s linear infinite" }} /> : <RefreshCw size={14} />}
          {aiLoading ? "Analyzing…" : (aiInsight ? "Re-analyze" : "Run AI Analysis")}
        </button>
      </div>

      {!latest && (
        <div className="glass" style={{ padding: "28px", textAlign: "center", color: "var(--muted)", fontSize: "0.84rem" }}>
          ⚠️ No sensor data available yet. Connect your ESP32 to Firebase to enable AI analysis.
        </div>
      )}

      {error && (
        <div className="glass" style={{ padding: "14px 18px", borderLeft: "3px solid #ef4444", background: "rgba(239,68,68,0.06)", color: "#ef4444", fontSize: "0.82rem" }}>
          {error}
        </div>
      )}

      {aiInsight && (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px" }}>

          {/* Summary */}
          <div className="glass" style={{ padding: "20px", gridColumn: "1 / -1" }}>
            <div style={{ fontSize: "0.65rem", color: "var(--muted)", textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: "8px", display: "flex", alignItems: "center", gap: "6px" }}>
              <Brain size={11} /> AI Summary
            </div>
            <p style={{ fontSize: "1rem", fontWeight: 600, lineHeight: 1.6, color: info.color }}>
              {aiInsight.summary}
            </p>
          </div>

          {/* Health Advice */}
          <div className="glass" style={{ padding: "18px" }}>
            <div style={{ fontSize: "0.65rem", color: "var(--muted)", textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: "12px", display: "flex", alignItems: "center", gap: "6px" }}>
              <Shield size={11} /> Health Advice
            </div>
            <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: "8px" }}>
              {aiInsight.healthAdvice.map((a, i) => (
                <li key={i} style={{ display: "flex", alignItems: "flex-start", gap: "8px", fontSize: "0.82rem" }}>
                  <span style={{ color: "#10b981", marginTop: "2px", flexShrink: 0 }}>✓</span>
                  <span style={{ color: "var(--text)" }}>{a}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Prediction */}
          <div className="glass" style={{ padding: "18px" }}>
            <div style={{ fontSize: "0.65rem", color: "var(--muted)", textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: "12px", display: "flex", alignItems: "center", gap: "6px" }}>
              <TrendingUp size={11} /> Trend Prediction
            </div>
            <p style={{ fontSize: "0.88rem", lineHeight: 1.7, color: "var(--text)" }}>
              {aiInsight.prediction}
            </p>
          </div>

          {/* Risk Factors */}
          <div className="glass" style={{ padding: "18px", gridColumn: "1 / -1" }}>
            <div style={{ fontSize: "0.65rem", color: "var(--muted)", textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: "12px", display: "flex", alignItems: "center", gap: "6px" }}>
              <AlertTriangle size={11} /> Risk Factors
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
              {aiInsight.riskFactors.length === 0
                ? <span style={{ fontSize: "0.82rem", color: "#10b981" }}>✓ No significant risk factors detected.</span>
                : aiInsight.riskFactors.map((r, i) => (
                  <div key={i} style={{
                    background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.2)",
                    borderRadius: "8px", padding: "6px 12px", fontSize: "0.78rem", color: "#ef4444",
                    display: "flex", alignItems: "center", gap: "6px",
                  }}>
                    <AlertTriangle size={11} /> {r}
                  </div>
                ))
              }
            </div>
          </div>
        </div>
      )}

      {/* Pollen Risk */}
      <div className="glass" style={{ overflow: "hidden" }}>
        <div style={{ padding: "14px 18px", borderBottom: "1px solid var(--border)", display: "flex", alignItems: "center", gap: "10px" }}>
          <div style={{ width: "4px", height: "16px", borderRadius: "2px", background: "linear-gradient(180deg,var(--accent),var(--accent2))" }} />
          <span style={{ fontSize: "0.85rem", fontWeight: 600 }}>🌸 Pollen Risk Assessment</span>
          <span style={{ marginLeft: "auto", fontSize: "0.76rem", fontWeight: 600, color: pollenColor }}>
            {pollenLevel} ({pollenScore}/100)
          </span>
        </div>
        <div style={{ padding: "18px", display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "12px" }}>
          {[
            { label: "Temperature",  value: `${temp.toFixed(1)}°C`,    ok: temp < 22,  note: temp > 22 ? "High – promotes pollen release" : "OK" },
            { label: "Humidity",     value: `${hum.toFixed(0)}%`,       ok: hum > 60,   note: hum < 60  ? "Low – pollen disperses easily" : "OK" },
            { label: "Wind Speed",   value: `${wind} km/h`,             ok: wind < 10,  note: wind > 10 && wind < 25 ? "Moderate – carries pollen" : "OK" },
          ].map(({ label, value, ok, note }) => (
            <div key={label} style={{ background: "rgba(255,255,255,0.03)", borderRadius: "10px", padding: "12px" }}>
              <div style={{ fontSize: "0.65rem", color: "var(--muted)", textTransform: "uppercase", letterSpacing: "0.07em" }}>{label}</div>
              <div style={{ fontSize: "1.2rem", fontWeight: 700, margin: "4px 0 2px", color: ok ? "#10b981" : "#f97316" }}>{value}</div>
              <div style={{ fontSize: "0.68rem", color: ok ? "#10b981" : "#f97316" }}>{note}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Allergy Risks */}
      {allergyRisks.length > 0 && (
        <div className="glass" style={{ overflow: "hidden" }}>
          <div style={{ padding: "14px 18px", borderBottom: "1px solid var(--border)", display: "flex", alignItems: "center", gap: "10px" }}>
            <div style={{ width: "4px", height: "16px", borderRadius: "2px", background: "linear-gradient(180deg,var(--accent),var(--accent2))" }} />
            <span style={{ fontSize: "0.85rem", fontWeight: 600 }}>🫁 Your Allergy Risk Profile</span>
          </div>
          <div style={{ padding: "16px", display: "flex", flexDirection: "column", gap: "10px" }}>
            {allergyRisks.map(({ name, risk, color }) => (
              <div key={name} style={{
                display: "flex", alignItems: "center", gap: "14px",
                background: `${color}0d`, border: `1px solid ${color}30`,
                borderRadius: "10px", padding: "12px 16px",
              }}>
                <div style={{ width: "10px", height: "10px", borderRadius: "50%", background: color, flexShrink: 0 }} />
                <div>
                  <div style={{ fontSize: "0.82rem", fontWeight: 600, color }}>{name}</div>
                  <div style={{ fontSize: "0.76rem", color: "var(--muted)", marginTop: "2px" }}>{risk}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tip */}
      <div className="glass" style={{ padding: "14px 18px", borderLeft: "3px solid var(--accent2)", background: "rgba(129,140,248,0.05)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "4px" }}>
          <Lightbulb size={14} color="var(--accent2)" />
          <span style={{ fontSize: "0.78rem", fontWeight: 600, color: "var(--accent2)" }}>Pro Tip</span>
        </div>
        <p style={{ fontSize: "0.78rem", color: "var(--muted)", lineHeight: 1.6 }}>
          Register your allergies in the <strong style={{ color: "var(--text)" }}>Profile</strong> page to get personalized risk assessments. AI analysis uses Gemini 1.5 Flash for real-time health insights based on your current sensor readings.
        </p>
      </div>
    </div>
  );
}
