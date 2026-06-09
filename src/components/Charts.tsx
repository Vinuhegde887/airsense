"use client";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Area, AreaChart, Legend,
} from "recharts";
import { HistoryEntry } from "@/lib/types";

interface Props { history: HistoryEntry[]; }

const TOOLTIP_STYLE = {
  backgroundColor: "#131e35",
  border: "1px solid rgba(99,179,255,0.12)",
  borderRadius: "10px",
  fontSize: "0.75rem",
  color: "#e2e8f0",
};

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="glass" style={{ overflow: "hidden" }}>
      <div style={{
        padding: "14px 18px",
        borderBottom: "1px solid var(--border)",
        display: "flex",
        alignItems: "center",
        gap: "10px",
      }}>
        <div style={{
          width: "4px", height: "16px", borderRadius: "2px",
          background: "linear-gradient(180deg, var(--accent), var(--accent2))",
          flexShrink: 0,
        }} />
        <span style={{ fontSize: "0.85rem", fontWeight: 600 }}>{title}</span>
      </div>
      <div style={{ padding: "16px", height: "200px" }}>
        {children}
      </div>
    </div>
  );
}

export default function Charts({ history }: Props) {
  const data = history.slice(-20).map((h, i) => ({
    t: i + 1,
    pm25: h.pm2_5 === -1 ? null : h.pm2_5,
    pm10: h.pm10 === -1 ? null : h.pm10,
    pm1:  h.pm1_0 === -1 ? null : h.pm1_0,
    temp: parseFloat(String(h.temperature || 0)),
    co:   parseFloat(String(h.co_ppm || 0)),
    aqi:  parseFloat(String(h.aqi_ppm || 0)),
    hum:  parseFloat(String(h.humidity || 0)),
  }));

  if (!data.length) {
    return (
      <div style={{
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        gap: "14px",
      }}>
        {["PM Particles", "Temperature & CO", "AQI Trend", "Humidity"].map(t => (
          <Panel key={t} title={t}>
            <div style={{
              height: "100%", display: "flex", alignItems: "center",
              justifyContent: "center", color: "var(--muted)", fontSize: "0.8rem",
            }}>
              Waiting for sensor data…
            </div>
          </Panel>
        ))}
      </div>
    );
  }

  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px" }}>
      {/* PM Chart */}
      <Panel title="PM Particles (µg/m³)">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 4, right: 4, bottom: 0, left: -20 }}>
            <defs>
              <linearGradient id="pm25g" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%"  stopColor="#f59e0b" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#f59e0b" stopOpacity={0.0} />
              </linearGradient>
              <linearGradient id="pm10g" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%"  stopColor="#ef4444" stopOpacity={0.2} />
                <stop offset="95%" stopColor="#ef4444" stopOpacity={0.0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
            <XAxis dataKey="t" tick={{ fill: "#475569", fontSize: 10 }} />
            <YAxis tick={{ fill: "#475569", fontSize: 10 }} />
            <Tooltip contentStyle={TOOLTIP_STYLE} />
            <Legend wrapperStyle={{ fontSize: "0.72rem", color: "#64748b" }} />
            <Area type="monotone" dataKey="pm25" name="PM2.5" stroke="#f59e0b" fill="url(#pm25g)" strokeWidth={2} dot={false} connectNulls />
            <Area type="monotone" dataKey="pm10" name="PM10"  stroke="#ef4444" fill="url(#pm10g)" strokeWidth={2} dot={false} connectNulls />
            <Line  type="monotone" dataKey="pm1"  name="PM1.0" stroke="#10b981" strokeWidth={1.5} dot={false} connectNulls />
          </AreaChart>
        </ResponsiveContainer>
      </Panel>

      {/* Temp & CO */}
      <Panel title="Temperature & CO (ppm)">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 4, right: 4, bottom: 0, left: -20 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
            <XAxis dataKey="t" tick={{ fill: "#475569", fontSize: 10 }} />
            <YAxis yAxisId="left"  tick={{ fill: "#475569", fontSize: 10 }} />
            <YAxis yAxisId="right" orientation="right" tick={{ fill: "#475569", fontSize: 10 }} />
            <Tooltip contentStyle={TOOLTIP_STYLE} />
            <Legend wrapperStyle={{ fontSize: "0.72rem", color: "#64748b" }} />
            <Line yAxisId="left"  type="monotone" dataKey="temp" name="Temp (°C)" stroke="#f97316" strokeWidth={2} dot={false} />
            <Line yAxisId="right" type="monotone" dataKey="co"   name="CO (ppm)"  stroke="#a855f7" strokeWidth={2} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </Panel>

      {/* AQI Trend */}
      <Panel title="AQI Trend">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 4, right: 4, bottom: 0, left: -20 }}>
            <defs>
              <linearGradient id="aqig" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%"  stopColor="#38bdf8" stopOpacity={0.35} />
                <stop offset="95%" stopColor="#38bdf8" stopOpacity={0.0}  />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
            <XAxis dataKey="t" tick={{ fill: "#475569", fontSize: 10 }} />
            <YAxis tick={{ fill: "#475569", fontSize: 10 }} />
            <Tooltip contentStyle={TOOLTIP_STYLE} />
            {/* AQI safety threshold lines */}
            <Area type="monotone" dataKey="aqi" name="AQI (ppm)" stroke="#38bdf8" fill="url(#aqig)" strokeWidth={2} dot={false} />
          </AreaChart>
        </ResponsiveContainer>
      </Panel>

      {/* Humidity */}
      <Panel title="Humidity (%)">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 4, right: 4, bottom: 0, left: -20 }}>
            <defs>
              <linearGradient id="humg" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%"  stopColor="#06b6d4" stopOpacity={0.35} />
                <stop offset="95%" stopColor="#06b6d4" stopOpacity={0.0}  />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
            <XAxis dataKey="t" tick={{ fill: "#475569", fontSize: 10 }} />
            <YAxis domain={[0, 100]} tick={{ fill: "#475569", fontSize: 10 }} />
            <Tooltip contentStyle={TOOLTIP_STYLE} />
            <Area type="monotone" dataKey="hum" name="Humidity (%)" stroke="#06b6d4" fill="url(#humg)" strokeWidth={2} dot={false} />
          </AreaChart>
        </ResponsiveContainer>
      </Panel>
    </div>
  );
}
