"use client";
import { useAppStore } from "@/store/appStore";
import AQIGauge from "@/components/AQIGauge";
import SensorCards from "@/components/SensorCards";
import Charts from "@/components/Charts";
import WeatherCard from "@/components/WeatherCard";
import { classifyAQI, fmt } from "@/lib/aqi";
import { MapPin, Clock, Cpu, AlertTriangle, CheckCircle2 } from "lucide-react";
import { formatUptime } from "@/lib/aqi";

export default function DashboardPage() {
  const { latest, history, weather } = useAppStore();
  const aqi = latest?.aqi_ppm || 0;
  const info = classifyAQI(aqi);

  // Pollen risk calculation
  const temp = latest?.temperature || 0;
  const hum  = latest?.humidity || 0;
  let pollenLevel = "Low";
  let pollenColor = "#10b981";
  if (temp > 20 && hum < 60) { pollenLevel = "Moderate"; pollenColor = "#f59e0b"; }
  if (temp > 25 && hum < 50) { pollenLevel = "High";     pollenColor = "#ef4444"; }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>

      {/* ── Hero Row ── */}
      <div style={{
        display: "grid",
        gridTemplateColumns: "auto 1fr 1fr",
        gap: "18px",
        alignItems: "stretch",
      }}>

        {/* AQI Gauge card */}
        <div className="glass glow-border-blue" style={{ padding: "24px 20px", display: "flex", flexDirection: "column", alignItems: "center", gap: "10px", minWidth: "220px" }}>
          <AQIGauge value={aqi} size={170} />
          <div style={{
            display: "inline-flex",
            padding: "5px 16px",
            borderRadius: "50px",
            fontSize: "0.78rem",
            fontWeight: 600,
            letterSpacing: "0.03em",
          }} className={info.badgeClass}>
            {info.label}
          </div>
        </div>

        {/* Status + chips */}
        <div className="glass" style={{ padding: "22px 24px", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          <div>
            <h1 style={{ fontSize: "1.5rem", fontWeight: 800, marginBottom: "6px", color: info.color }}>
              {info.label}
            </h1>
            <p style={{ fontSize: "0.84rem", color: "var(--muted)", lineHeight: 1.6, marginBottom: "18px" }}>
              {info.description}
            </p>
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
            {[
              { icon: <MapPin size={12} />, label: "Lat", value: fmt(latest?.lat ?? null, 5) },
              { icon: <MapPin size={12} />, label: "Lng", value: fmt(latest?.lng ?? null, 5) },
              { icon: <Clock size={12} />,  label: "Updated", value: latest?.timestamp ? new Date().toLocaleTimeString() : "—" },
              { icon: <Cpu size={12} />,    label: "Uptime",  value: latest?.timestamp ? formatUptime(latest.timestamp) : "—" },
            ].map(({ icon, label, value }) => (
              <div key={label} style={{
                background: "rgba(255,255,255,0.04)",
                border: "1px solid var(--border)",
                borderRadius: "8px",
                padding: "6px 12px",
                fontSize: "0.75rem",
                display: "flex",
                alignItems: "center",
                gap: "5px",
                color: "var(--muted)",
              }}>
                {icon} {label}: <strong style={{ color: "var(--accent)", marginLeft: "3px" }}>{value}</strong>
              </div>
            ))}
          </div>
        </div>

        {/* Weather */}
        <WeatherCard weather={weather} />
      </div>

      {/* ── Sensor Cards ── */}
      <SensorCards data={latest} />

      {/* ── Alert bar ── */}
      {latest && (
        <div className="glass" style={{
          padding: "12px 18px",
          display: "flex",
          alignItems: "center",
          gap: "12px",
          borderLeft: `3px solid ${info.color}`,
          background: `${info.color}0d`,
        }}>
          {info.level >= 2
            ? <AlertTriangle size={16} color={info.color} />
            : <CheckCircle2 size={16} color={info.color} />
          }
          <div>
            <span style={{ fontWeight: 600, color: info.color, fontSize: "0.82rem" }}>
              Air Quality Alert:{" "}
            </span>
            <span style={{ fontSize: "0.82rem", color: "var(--text)" }}>{info.description}</span>
          </div>
          {/* Pollen */}
          <div style={{ marginLeft: "auto", fontSize: "0.76rem", color: pollenColor, display: "flex", alignItems: "center", gap: "5px" }}>
            🌸 Pollen Risk: <strong>{pollenLevel}</strong>
          </div>
        </div>
      )}

      {/* ── Charts ── */}
      <Charts history={history} />

      {/* ── Recent readings table ── */}
      <div className="glass" style={{ overflow: "hidden" }}>
        <div style={{
          padding: "14px 18px",
          borderBottom: "1px solid var(--border)",
          display: "flex",
          alignItems: "center",
          gap: "10px",
          justifyContent: "space-between",
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <div style={{ width: "4px", height: "16px", borderRadius: "2px", background: "linear-gradient(180deg, var(--accent), var(--accent2))" }} />
            <span style={{ fontSize: "0.85rem", fontWeight: 600 }}>Recent Readings</span>
          </div>
          <span style={{ fontSize: "0.72rem", color: "var(--muted)" }}>{history.length} readings</span>
        </div>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.76rem" }}>
            <thead>
              <tr>
                {["#","Time","Temp °C","Humidity %","CO ppm","AQI ppm","PM1.0","PM2.5","PM10","Status"].map(h => (
                  <th key={h} style={{ padding: "10px 12px", textAlign: "left", color: "var(--muted)", fontWeight: 500, borderBottom: "1px solid var(--border)", whiteSpace: "nowrap" }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {history.length === 0 ? (
                <tr><td colSpan={10} style={{ textAlign: "center", padding: "28px", color: "var(--muted)" }}>Waiting for data…</td></tr>
              ) : (
                (() => {
                  const nowMs = Date.now();
                  const maxUptime = Math.max(0, ...history.filter(h => h.timestamp < 1000000000).map(h => h.timestamp));
                  const getRealDate = (ts: number) => {
                    if (!ts) return new Date();
                    if (ts > 1000000000) return new Date(ts * 1000);
                    return new Date(nowMs - ((maxUptime - ts) * 1000));
                  };

                  return [...history].reverse().slice(0, 15).map((r, i) => {
                    const ac = classifyAQI(parseFloat(String(r.aqi_ppm)) || 0);
                    const t = r.timestamp ? getRealDate(r.timestamp).toLocaleTimeString("en-IN", { timeZone: "Asia/Kolkata" }) : "—";
                    return (
                    <tr key={r.id}
                      style={{ borderBottom: "1px solid var(--border)", transition: "background 0.15s" }}
                      onMouseEnter={(e) => (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.02)"}
                      onMouseLeave={(e) => (e.currentTarget as HTMLElement).style.background = "transparent"}
                    >
                      <td style={{ padding: "9px 12px", color: "var(--muted)" }}>{i + 1}</td>
                      <td style={{ padding: "9px 12px" }}>{t}</td>
                      <td style={{ padding: "9px 12px" }}>{fmt(r.temperature)}</td>
                      <td style={{ padding: "9px 12px" }}>{fmt(r.humidity)}</td>
                      <td style={{ padding: "9px 12px" }}>{fmt(r.co_ppm)}</td>
                      <td style={{ padding: "9px 12px" }}>{fmt(r.aqi_ppm)}</td>
                      <td style={{ padding: "9px 12px" }}>{r.pm1_0 === -1 ? "—" : r.pm1_0}</td>
                      <td style={{ padding: "9px 12px" }}>{r.pm2_5 === -1 ? "—" : r.pm2_5}</td>
                      <td style={{ padding: "9px 12px" }}>{r.pm10  === -1 ? "—" : r.pm10}</td>
                      <td style={{ padding: "9px 12px" }}>
                        <span className={ac.badgeClass} style={{
                          display: "inline-flex", padding: "3px 8px",
                          borderRadius: "20px", fontSize: "0.67rem", fontWeight: 600,
                        }}>
                          {ac.label}
                        </span>
                      </td>
                    </tr>
                  );
                  });
                })()
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
