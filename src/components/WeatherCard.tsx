"use client";
import { WeatherData } from "@/lib/types";
import { Wind, Droplets, Thermometer, Eye, Gauge } from "lucide-react";

interface Props { weather: WeatherData | null; }

export default function WeatherCard({ weather }: Props) {
  if (!weather) {
    return (
      <div className="glass" style={{ padding: "20px", minHeight: "140px", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <span style={{ color: "var(--muted)", fontSize: "0.8rem" }}>Loading weather…</span>
      </div>
    );
  }

  const stats = [
    { icon: <Wind size={13} />,         label: "Wind",       value: `${weather.windSpeed} km/h` },
    { icon: <Droplets size={13} />,     label: "Humidity",   value: `${weather.humidity}%` },
    { icon: <Gauge size={13} />,        label: "Pressure",   value: `${weather.pressure} hPa` },
    { icon: <Eye size={13} />,          label: "Visibility", value: `${weather.visibility} km` },
    { icon: <Thermometer size={13} />,  label: "Feels like", value: `${weather.feels_like}°C` },
  ];

  return (
    <div className="glass" style={{ padding: "18px 20px" }}>
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: "16px" }}>
        <div>
          <div style={{ fontSize: "0.65rem", color: "var(--muted)", textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: "4px" }}>
            Current Weather
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <span style={{ fontSize: "2.4rem" }}>{weather.icon}</span>
            <div>
              <div style={{ fontSize: "1.9rem", fontWeight: 800, lineHeight: 1, color: "var(--accent)" }}>
                {weather.temp}°C
              </div>
              <div style={{ fontSize: "0.75rem", color: "var(--muted)", marginTop: "2px", textTransform: "capitalize" }}>
                {weather.description}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(5, 1fr)",
        gap: "8px",
      }}>
        {stats.map(({ icon, label, value }) => (
          <div key={label} style={{
            background: "rgba(255,255,255,0.03)",
            borderRadius: "8px",
            padding: "8px 6px",
            textAlign: "center",
          }}>
            <div style={{ color: "var(--accent)", marginBottom: "3px", display: "flex", justifyContent: "center" }}>
              {icon}
            </div>
            <div style={{ fontSize: "0.8rem", fontWeight: 600 }}>{value}</div>
            <div style={{ fontSize: "0.6rem", color: "var(--muted)", marginTop: "1px" }}>{label}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
