"use client";
import { SensorReading } from "@/lib/types";
import { fmt } from "@/lib/aqi";

interface SensorDef {
  key: keyof SensorReading;
  label: string;
  icon: string;
  unit: string;
  max: number;
  color: string;
}

const SENSORS: SensorDef[] = [
  { key: "temperature", label: "Temperature", icon: "🌡️", unit: "°C",    max: 50,  color: "#f97316" },
  { key: "humidity",    label: "Humidity",    icon: "💧", unit: "%",     max: 100, color: "#06b6d4" },
  { key: "co_ppm",      label: "CO Level",    icon: "☁️", unit: "ppm",   max: 200, color: "#a855f7" },
  { key: "aqi_ppm",     label: "Air Quality", icon: "🌬️", unit: "ppm",   max: 300, color: "#38bdf8" },
  { key: "pm1_0",       label: "PM 1.0",      icon: "🔬", unit: "µg/m³", max: 150, color: "#10b981" },
  { key: "pm2_5",       label: "PM 2.5",      icon: "💨", unit: "µg/m³", max: 150, color: "#f59e0b" },
  { key: "pm10",        label: "PM 10",       icon: "🌫️", unit: "µg/m³", max: 300, color: "#ef4444" },
];

interface Props {
  data: SensorReading | null;
}

export default function SensorCards({ data }: Props) {
  return (
    <div style={{
      display: "grid",
      gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))",
      gap: "12px",
    }}>
      {SENSORS.map((s) => {
        const raw = data ? (data[s.key] as number) : null;
        const valid = raw !== null && raw !== -1;
        const pct = valid ? Math.min((raw! / s.max) * 100, 100) : 0;
        const display = valid ? fmt(raw!, s.key === "pm1_0" || s.key === "pm2_5" || s.key === "pm10" ? 0 : 1) : "—";

        return (
          <div
            key={s.key}
            className="glass"
            style={{
              padding: "16px",
              position: "relative",
              overflow: "hidden",
              transition: "transform 0.2s, box-shadow 0.2s",
              cursor: "default",
              animation: "fadeInUp 0.4s ease both",
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLElement).style.transform = "translateY(-3px)";
              (e.currentTarget as HTMLElement).style.boxShadow = `0 12px 32px rgba(0,0,0,0.4), 0 0 20px ${s.color}18`;
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLElement).style.transform = "translateY(0)";
              (e.currentTarget as HTMLElement).style.boxShadow = "";
            }}
          >
            {/* Glow orb */}
            <div style={{
              position: "absolute",
              top: "-20px",
              right: "-20px",
              width: "70px",
              height: "70px",
              borderRadius: "50%",
              background: `radial-gradient(circle, ${s.color}18, transparent 70%)`,
              pointerEvents: "none",
            }} />

            <div style={{ fontSize: "1.3rem", marginBottom: "8px" }}>{s.icon}</div>
            <div style={{ fontSize: "0.65rem", color: "var(--muted)", textTransform: "uppercase", letterSpacing: "0.07em" }}>
              {s.label}
            </div>
            <div style={{
              fontSize: "1.75rem",
              fontWeight: 800,
              lineHeight: 1.1,
              margin: "4px 0 1px",
              color: valid ? s.color : "var(--muted2)",
            }}>
              {display}
            </div>
            <div style={{ fontSize: "0.7rem", color: "var(--muted)" }}>{s.unit}</div>

            {/* Progress bar */}
            <div style={{
              height: "3px",
              background: "rgba(255,255,255,0.06)",
              borderRadius: "2px",
              marginTop: "12px",
            }}>
              <div style={{
                height: "100%",
                width: `${pct}%`,
                borderRadius: "2px",
                background: `linear-gradient(90deg, ${s.color}aa, ${s.color})`,
                transition: "width 0.8s cubic-bezier(0.4, 0, 0.2, 1)",
                boxShadow: `0 0 6px ${s.color}66`,
              }} />
            </div>
          </div>
        );
      })}
    </div>
  );
}
