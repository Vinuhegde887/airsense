"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard, Map, History, Brain, User, Wind, X, ChevronLeft, ChevronRight, Navigation
} from "lucide-react";
import { useAppStore } from "@/store/appStore";

const NAV = [
  { href: "/",          label: "Dashboard",  icon: LayoutDashboard },
  { href: "/map",       label: "Live Map",   icon: Map },
  { href: "/routes",    label: "Routes",     icon: Navigation },
  { href: "/history",   label: "History",    icon: History },
  { href: "/ai",        label: "AI Insights",icon: Brain },
  { href: "/profile",   label: "Profile",    icon: User },
];

export default function Sidebar() {
  const pathname = usePathname();
  const { sidebarOpen, setSidebarOpen } = useAppStore();

  return (
    <>
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        style={{
          width: sidebarOpen ? "220px" : "68px",
          minWidth: sidebarOpen ? "220px" : "68px",
          background: "var(--surface)",
          borderRight: "1px solid var(--border)",
          transition: "width 0.25s ease, min-width 0.25s ease",
          display: "flex",
          flexDirection: "column",
          position: "fixed",
          top: 0,
          left: 0,
          height: "100vh",
          zIndex: 40,
          overflow: "hidden",
        }}
      >
        {/* Logo */}
        <div style={{
          padding: "18px 16px",
          display: "flex",
          alignItems: "center",
          gap: "12px",
          borderBottom: "1px solid var(--border)",
          minHeight: "64px",
        }}>
          <div style={{
            width: "36px",
            height: "36px",
            borderRadius: "10px",
            background: "linear-gradient(135deg, var(--accent), var(--accent2))",
            display: "grid",
            placeItems: "center",
            flexShrink: 0,
            boxShadow: "0 0 20px var(--glow-blue)",
          }}>
            <Wind size={18} color="#fff" />
          </div>
          {sidebarOpen && (
            <div style={{ overflow: "hidden", whiteSpace: "nowrap" }}>
              <div className="grad-text" style={{ fontSize: "1rem", fontWeight: 800, lineHeight: 1 }}>
                AirSense
              </div>
              <div style={{ fontSize: "0.62rem", color: "var(--muted)", marginTop: "2px" }}>
                ESP32 · Firebase · AI
              </div>
            </div>
          )}
        </div>

        {/* Nav links */}
        <nav style={{ flex: 1, padding: "12px 8px", display: "flex", flexDirection: "column", gap: "4px" }}>
          {NAV.map(({ href, label, icon: Icon }) => {
            const active = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "12px",
                  padding: sidebarOpen ? "10px 12px" : "10px 16px",
                  borderRadius: "10px",
                  background: active ? "rgba(56,189,248,0.12)" : "transparent",
                  border: active ? "1px solid rgba(56,189,248,0.2)" : "1px solid transparent",
                  color: active ? "var(--accent)" : "var(--muted)",
                  fontWeight: active ? 600 : 400,
                  fontSize: "0.85rem",
                  textDecoration: "none",
                  transition: "all 0.15s ease",
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                }}
                onMouseEnter={(e) => {
                  if (!active) {
                    (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.04)";
                    (e.currentTarget as HTMLElement).style.color = "var(--text)";
                  }
                }}
                onMouseLeave={(e) => {
                  if (!active) {
                    (e.currentTarget as HTMLElement).style.background = "transparent";
                    (e.currentTarget as HTMLElement).style.color = "var(--muted)";
                  }
                }}
              >
                <Icon size={18} style={{ flexShrink: 0 }} />
                {sidebarOpen && <span>{label}</span>}
              </Link>
            );
          })}
        </nav>

        {/* Toggle button */}
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          style={{
            margin: "12px 8px",
            padding: "10px",
            borderRadius: "10px",
            background: "rgba(255,255,255,0.04)",
            border: "1px solid var(--border)",
            color: "var(--muted)",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: sidebarOpen ? "flex-end" : "center",
            gap: "8px",
            fontSize: "0.8rem",
            transition: "all 0.15s",
          }}
        >
          {sidebarOpen ? <><span>Collapse</span><ChevronLeft size={15} /></> : <ChevronRight size={15} />}
        </button>
      </aside>
    </>
  );
}
