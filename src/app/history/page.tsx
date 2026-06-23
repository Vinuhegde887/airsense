"use client";
import { useAppStore } from "@/store/appStore";
import { classifyAQI, fmt } from "@/lib/aqi";
import { Download } from "lucide-react";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend, ReferenceLine,
} from "recharts";

const TOOLTIP_STYLE = {
  backgroundColor: "#131e35",
  border: "1px solid rgba(99,179,255,0.12)",
  borderRadius: "10px",
  fontSize: "0.75rem",
  color: "#e2e8f0",
};

export default function HistoryPage() {
  const { history } = useAppStore();

  const sorted = [...history].sort((a, b) => a.timestamp - b.timestamp);
  
  // To fix 1970 dates: if the timestamp is an "uptime" (< 1 billion), we calculate its real time
  // by assuming the most recent uptime happened right now.
  const nowMs = Date.now();
  const maxUptime = Math.max(0, ...sorted.filter(h => h.timestamp < 1000000000).map(h => h.timestamp));
  const getRealDate = (ts: number) => {
    if (!ts) return new Date();
    if (ts > 1000000000) return new Date(ts * 1000);
    return new Date(nowMs - ((maxUptime - ts) * 1000));
  };

  const data = sorted.map((h, i) => ({
    idx: i + 1,
    time: h.timestamp ? getRealDate(h.timestamp).toLocaleTimeString("en-IN", { timeZone: "Asia/Kolkata" }) : String(i + 1),
    temp: parseFloat(String(h.temperature || 0)),
    hum:  parseFloat(String(h.humidity || 0)),
    co:   parseFloat(String(h.co_ppm || 0)),
    aqi:  parseFloat(String(h.aqi_ppm || 0)),
    pm25: h.pm2_5 === -1 ? null : h.pm2_5,
    pm10: h.pm10  === -1 ? null : h.pm10,
  }));

  // Stats
  const aqiValues = data.map(d => d.aqi).filter(Boolean);
  const avgAQI = aqiValues.length ? (aqiValues.reduce((a, b) => a + b, 0) / aqiValues.length).toFixed(1) : "—";
  const maxAQI = aqiValues.length ? Math.max(...aqiValues).toFixed(1) : "—";
  const minAQI = aqiValues.length ? Math.min(...aqiValues).toFixed(1) : "—";

  // Download CSV
  function downloadCSV() {
    const cols = ["time","temperature","humidity","co_ppm","aqi_ppm","pm1_0","pm2_5","pm10"];
    const rows = sorted.map(h => {
      let dateStr = "";
      if (h.timestamp) {
        const dt = getRealDate(h.timestamp);
        dateStr = `"${dt.toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}"`;
      }
      return cols.map(k => k === "time" ? dateStr : (h[k as keyof typeof h] ?? "")).join(",")
    });
    const csv = [cols.join(","), ...rows].join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    a.download = `airsense_history_${new Date().toISOString().slice(0,10)}.csv`;
    a.click();
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>

      {/* Summary stats */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: "12px" }}>
        {[
          { label: "Total Readings",  value: history.length, icon: "📊" },
          { label: "Avg AQI",         value: avgAQI,         icon: "📈", suffix: " ppm" },
          { label: "Peak AQI",        value: maxAQI,         icon: "⚠️", suffix: " ppm", color: "#ef4444" },
          { label: "Best AQI",        value: minAQI,         icon: "✅", suffix: " ppm", color: "#10b981" },
        ].map(({ label, value, icon, suffix = "", color }) => (
          <div key={label} className="glass" style={{ padding: "16px 18px" }}>
            <div style={{ fontSize: "1.2rem", marginBottom: "6px" }}>{icon}</div>
            <div style={{ fontSize: "0.65rem", color: "var(--muted)", textTransform: "uppercase", letterSpacing: "0.07em" }}>{label}</div>
            <div style={{ fontSize: "1.5rem", fontWeight: 800, color: color || "var(--accent)", marginTop: "3px" }}>
              {value}{suffix}
            </div>
          </div>
        ))}
      </div>

      {/* Full AQI chart */}
      <div className="glass" style={{ overflow: "hidden" }}>
        <div style={{ padding: "14px 18px", borderBottom: "1px solid var(--border)", display: "flex", alignItems: "center", gap: "10px", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <div style={{ width: "4px", height: "16px", borderRadius: "2px", background: "linear-gradient(180deg,var(--accent),var(--accent2))" }} />
            <span style={{ fontSize: "0.85rem", fontWeight: 600 }}>Full AQI History ({data.length} readings)</span>
          </div>
          <button
            onClick={downloadCSV}
            style={{
              display: "flex", alignItems: "center", gap: "5px",
              background: "rgba(56,189,248,0.1)", border: "1px solid rgba(56,189,248,0.2)",
              borderRadius: "8px", padding: "6px 12px", color: "var(--accent)",
              fontSize: "0.76rem", cursor: "pointer", fontWeight: 500,
            }}
          >
            <Download size={13} /> Export CSV
          </button>
        </div>
        <div style={{ padding: "16px", height: "240px" }}>
          {data.length === 0
            ? <div style={{ height: "100%", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--muted)", fontSize: "0.8rem" }}>No data yet…</div>
            : (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data} margin={{ top: 4, right: 8, bottom: 0, left: -16 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                  <XAxis dataKey="time" tick={{ fill: "#475569", fontSize: 9 }} interval="preserveStartEnd" />
                  <YAxis tick={{ fill: "#475569", fontSize: 10 }} />
                  <Tooltip contentStyle={TOOLTIP_STYLE} />
                  <Legend wrapperStyle={{ fontSize: "0.72rem", color: "#64748b" }} />
                  <ReferenceLine y={50}  stroke="#10b981" strokeDasharray="4 4" label={{ value: "Good", fill: "#10b981", fontSize: 9 }} />
                  <ReferenceLine y={100} stroke="#f59e0b" strokeDasharray="4 4" label={{ value: "Mod",  fill: "#f59e0b", fontSize: 9 }} />
                  <ReferenceLine y={150} stroke="#ef4444" strokeDasharray="4 4" label={{ value: "UH",   fill: "#ef4444", fontSize: 9 }} />
                  <Line type="monotone" dataKey="aqi" name="AQI (ppm)" stroke="#38bdf8" strokeWidth={2} dot={false} />
                  <Line type="monotone" dataKey="pm25" name="PM2.5"    stroke="#f59e0b" strokeWidth={1.5} dot={false} connectNulls />
                </LineChart>
              </ResponsiveContainer>
            )
          }
        </div>
      </div>

      {/* Full data table */}
      <div className="glass" style={{ overflow: "hidden" }}>
        <div style={{ padding: "14px 18px", borderBottom: "1px solid var(--border)", display: "flex", alignItems: "center", gap: "10px" }}>
          <div style={{ width: "4px", height: "16px", borderRadius: "2px", background: "linear-gradient(180deg,var(--accent),var(--accent2))" }} />
          <span style={{ fontSize: "0.85rem", fontWeight: 600 }}>Complete Data Log</span>
        </div>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.75rem" }}>
            <thead>
              <tr>
                {["#","Time","Temp °C","Humid %","CO ppm","AQI ppm","PM1.0","PM2.5","PM10","Status"].map(h => (
                  <th key={h} style={{ padding: "10px 12px", textAlign: "left", color: "var(--muted)", fontWeight: 500, borderBottom: "1px solid var(--border)", whiteSpace: "nowrap" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {sorted.length === 0
                ? <tr><td colSpan={10} style={{ textAlign: "center", padding: "28px", color: "var(--muted)" }}>No history yet…</td></tr>
                : [...sorted].reverse().map((r, i) => {
                  const ac = classifyAQI(parseFloat(String(r.aqi_ppm)) || 0);
                  const t  = r.timestamp ? new Date(r.timestamp * 1000).toLocaleTimeString() : "—";
                  return (
                    <tr key={r.id}
                      style={{ borderBottom: "1px solid var(--border)", transition: "background 0.15s" }}
                      onMouseEnter={(e) => (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.02)"}
                      onMouseLeave={(e) => (e.currentTarget as HTMLElement).style.background = "transparent"}
                    >
                      <td style={{ padding: "9px 12px", color: "var(--muted)" }}>{i + 1}</td>
                      <td style={{ padding: "9px 12px", whiteSpace: "nowrap" }}>{t}</td>
                      <td style={{ padding: "9px 12px" }}>{fmt(r.temperature)}</td>
                      <td style={{ padding: "9px 12px" }}>{fmt(r.humidity)}</td>
                      <td style={{ padding: "9px 12px" }}>{fmt(r.co_ppm)}</td>
                      <td style={{ padding: "9px 12px", color: ac.color, fontWeight: 600 }}>{fmt(r.aqi_ppm)}</td>
                      <td style={{ padding: "9px 12px" }}>{r.pm1_0 === -1 ? "—" : r.pm1_0}</td>
                      <td style={{ padding: "9px 12px" }}>{r.pm2_5 === -1 ? "—" : r.pm2_5}</td>
                      <td style={{ padding: "9px 12px" }}>{r.pm10  === -1 ? "—" : r.pm10}</td>
                      <td style={{ padding: "9px 12px" }}>
                        <span className={ac.badgeClass} style={{ display: "inline-flex", padding: "3px 8px", borderRadius: "20px", fontSize: "0.67rem", fontWeight: 600 }}>
                          {ac.label}
                        </span>
                      </td>
                    </tr>
                  );
                })
              }
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
