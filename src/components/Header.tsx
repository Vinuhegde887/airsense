"use client";
import { useAppStore } from "@/store/appStore";
import { Menu, RefreshCw } from "lucide-react";
import { usePathname } from "next/navigation";

const PAGE_TITLES: Record<string, string> = {
  "/":        "Dashboard",
  "/map":     "Live Map",
  "/history": "History",
  "/ai":      "AI Insights",
  "/profile": "Profile",
};

export default function Header() {
  const { isLive, latest, setSidebarOpen, sidebarOpen } = useAppStore();
  const pathname = usePathname();
  const title = PAGE_TITLES[pathname] || "AirSense";
  const lastUpdate = latest?.timestamp
    ? new Date(latest.timestamp * 1000).toLocaleTimeString()
    : null;

  return (
    <header style={{
      height: "64px",
      background: "rgba(15,22,41,0.85)",
      backdropFilter: "blur(20px)",
      borderBottom: "1px solid var(--border)",
      display: "flex",
      alignItems: "center",
      padding: "0 20px",
      gap: "16px",
      position: "sticky",
      top: 0,
      zIndex: 20,
    }}>
      {/* Hamburger (mobile) */}
      <button
        onClick={() => setSidebarOpen(!sidebarOpen)}
        style={{
          display: "none",
          background: "none",
          border: "none",
          color: "var(--muted)",
          cursor: "pointer",
          padding: "4px",
        }}
        className="lg-hidden-btn"
      >
        <Menu size={20} />
      </button>

      <h2 style={{ fontSize: "1rem", fontWeight: 700, color: "var(--text)" }}>{title}</h2>

      <div style={{ flex: 1 }} />

      {/* Last update */}
      {lastUpdate && (
        <div style={{
          fontSize: "0.72rem",
          color: "var(--muted)",
          display: "flex",
          alignItems: "center",
          gap: "5px",
        }}>
          <RefreshCw size={11} />
          Updated {lastUpdate}
        </div>
      )}

      {/* Live pill */}
      <div style={{
        display: "flex",
        alignItems: "center",
        gap: "7px",
        background: "var(--card)",
        border: "1px solid var(--border)",
        borderRadius: "50px",
        padding: "6px 14px",
        fontSize: "0.76rem",
        fontWeight: 500,
      }}>
        <div
          className={isLive ? "animate-pulse-dot" : ""}
          style={{
            width: "8px",
            height: "8px",
            borderRadius: "50%",
            background: isLive ? "var(--good)" : "var(--muted)",
            boxShadow: isLive ? "0 0 8px var(--good)" : "none",
          }}
        />
        <span style={{ color: isLive ? "var(--good)" : "var(--muted)" }}>
          {isLive ? "Live" : "Offline"}
        </span>
      </div>
    </header>
  );
}
