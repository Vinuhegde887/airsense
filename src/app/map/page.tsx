"use client";
import { useState } from "react";
import dynamic from "next/dynamic";
import { useAppStore } from "@/store/appStore";
import { classifyAQI } from "@/lib/aqi";
import { MapPin } from "lucide-react";

// Dynamic import to avoid SSR issues with Leaflet
const LeafletMap = dynamic(() => import("@/components/LeafletMap"), {
  ssr: false,
  loading: () => (
    <div style={{
      height: "520px", display: "flex", alignItems: "center",
      justifyContent: "center", color: "var(--muted)", fontSize: "0.85rem",
    }}>
      Loading map…
    </div>
  ),
});

export default function MapPage() {
  const { latest, history } = useAppStore();
  const [showRegional, setShowRegional] = useState(false);
  const aqi = latest?.aqi_ppm || 0;
  const info = classifyAQI(aqi);

  return (
    <div style={{ position: "relative", width: "100%", height: "calc(100vh - 100px)", overflow: "hidden", borderRadius: "12px" }}>

      {/* Map (Background) */}
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, zIndex: 1 }}>
        <LeafletMap latest={latest} history={history} showRegional={showRegional} />
      </div>

      {/* Dynamic AQI Map Tint (changes based on local air quality) */}
      {!showRegional && latest && (
        <div style={{
          position: "absolute", top: 0, left: 0, right: 0, bottom: 0,
          background: info.color,
          opacity: 0.2,
          pointerEvents: "none",
          mixBlendMode: "multiply",
          zIndex: 2,
          transition: "background 1s ease, opacity 0.5s ease"
        }} />
      )}

      {/* Floating Stats Widget (Top Left) */}
      <div style={{
        position: "absolute", top: "20px", left: "20px", zIndex: 10,
        display: "flex", flexDirection: "column", gap: "12px",
        width: "320px", maxWidth: "calc(100vw - 40px)"
      }}>
        <div className="glass" style={{
          padding: "14px 18px",
          display: "flex",
          alignItems: "center",
          gap: "10px",
          backdropFilter: "blur(12px)",
          background: "rgba(15, 23, 42, 0.65)",
          border: "1px solid rgba(255, 255, 255, 0.1)"
        }}>
          <div style={{ width: "4px", height: "16px", borderRadius: "2px", background: "linear-gradient(180deg, var(--accent), var(--accent2))" }} />
          <span style={{ fontSize: "0.85rem", fontWeight: 600 }}>Live Sensor Map</span>
          <span style={{ marginLeft: "auto", fontSize: "0.72rem", color: "var(--muted)", display: "flex", alignItems: "center", gap: "4px" }}>
            <MapPin size={11} /> {history.length} data points
          </span>
        </div>

        <div className="glass" style={{
          padding: "10px 14px",
          display: "flex",
          alignItems: "center",
          gap: "12px",
          backdropFilter: "blur(12px)",
          background: "rgba(15, 23, 42, 0.65)",
          border: "1px solid rgba(255, 255, 255, 0.1)",
          cursor: "pointer",
          userSelect: "none"
        }} onClick={() => setShowRegional(!showRegional)}>
          <div style={{
            width: "36px", height: "20px", borderRadius: "10px", background: showRegional ? "var(--accent)" : "rgba(255,255,255,0.2)",
            position: "relative", transition: "background 0.3s"
          }}>
            <div style={{
              position: "absolute", top: "2px", left: showRegional ? "18px" : "2px",
              width: "16px", height: "16px", borderRadius: "50%", background: "white",
              transition: "left 0.3s"
            }} />
          </div>
          <span style={{ fontSize: "0.8rem", fontWeight: 600 }}>Show Global AQI Heatmap</span>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
          {[
            { label: "Sensor Location", value: latest ? `${(latest.lat || 0).toFixed(4)}, ${(latest.lng || 0).toFixed(4)}` : "—", icon: "📍" },
            { label: "AQI Level",       value: latest ? `${aqi.toFixed(0)} ppm` : "—", icon: "🌬️", color: info.color },
            { label: "PM 2.5",          value: latest?.pm2_5 !== -1 ? `${latest?.pm2_5 || "—"} µg/m³` : "—", icon: "💨" },
            { label: "History Points",  value: `${history.length} pts`, icon: "🗺️" },
          ].map(({ label, value, icon, color }) => (
            <div key={label} className="glass" style={{
              padding: "12px",
              backdropFilter: "blur(12px)",
              background: "rgba(15, 23, 42, 0.65)",
              border: "1px solid rgba(255, 255, 255, 0.1)"
            }}>
              <div style={{ fontSize: "1.1rem", marginBottom: "4px" }}>{icon}</div>
              <div style={{ fontSize: "0.6rem", color: "var(--muted)", textTransform: "uppercase", letterSpacing: "0.05em" }}>{label}</div>
              <div style={{ fontSize: "1.1rem", fontWeight: 700, color: color || "var(--text)", marginTop: "2px" }}>{value}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Floating Legend Widget (Bottom Center or Bottom Right) */}
      <div className="glass" style={{
        position: "absolute", bottom: "30px", right: "20px", zIndex: 10,
        padding: "16px 20px",
        backdropFilter: "blur(12px)",
        background: "rgba(15, 23, 42, 0.8)",
        border: "1px solid rgba(255, 255, 255, 0.1)",
        display: "flex", alignItems: "center", gap: "16px",
        borderRadius: "12px",
        boxShadow: "0 8px 32px rgba(0, 0, 0, 0.3)"
      }}>
        <div style={{ fontSize: "0.85rem", fontWeight: 700, color: "white" }}>AQI</div>
        <div style={{ position: "relative", width: "260px", height: "14px", borderRadius: "7px", background: "linear-gradient(to right, #00e400 0%, #00e400 10%, #ffff00 10%, #ffff00 20%, #ff7e00 20%, #ff7e00 40%, #ff0000 40%, #ff0000 60%, #8f3f97 60%, #8f3f97 80%, #7e0023 80%, #7e0023 100%)" }}>
           <div style={{ position: "absolute", left: "0%", top: "18px", fontSize: "0.65rem", color: "#ddd", fontWeight: 600 }}>0</div>
           <div style={{ position: "absolute", left: "10%", top: "18px", fontSize: "0.65rem", color: "#ddd", fontWeight: 600, transform: "translateX(-50%)" }}>50</div>
           <div style={{ position: "absolute", left: "20%", top: "18px", fontSize: "0.65rem", color: "#ddd", fontWeight: 600, transform: "translateX(-50%)" }}>100</div>
           <div style={{ position: "absolute", left: "40%", top: "18px", fontSize: "0.65rem", color: "#ddd", fontWeight: 600, transform: "translateX(-50%)" }}>200</div>
           <div style={{ position: "absolute", left: "60%", top: "18px", fontSize: "0.65rem", color: "#ddd", fontWeight: 600, transform: "translateX(-50%)" }}>300</div>
           <div style={{ position: "absolute", left: "80%", top: "18px", fontSize: "0.65rem", color: "#ddd", fontWeight: 600, transform: "translateX(-50%)" }}>400</div>
           <div style={{ position: "absolute", left: "100%", top: "18px", fontSize: "0.65rem", color: "#ddd", fontWeight: 600, transform: "translateX(-100%)" }}>500</div>
        </div>
      </div>
    </div>
  );
}
