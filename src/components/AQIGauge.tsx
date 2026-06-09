"use client";
import { useEffect, useRef } from "react";
import { classifyAQI } from "@/lib/aqi";

interface Props {
  value: number;
  max?: number;
  size?: number;
}

export default function AQIGauge({ value, max = 300, size = 180 }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const info = classifyAQI(value);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const w = size, h = size;
    const cx = w / 2, cy = h / 2;
    const r = w * 0.38;
    const lw = w * 0.07;
    canvas.width = w;
    canvas.height = h;

    ctx.clearRect(0, 0, w, h);

    // Background arc
    ctx.beginPath();
    ctx.arc(cx, cy, r, Math.PI * 0.75, Math.PI * 2.25);
    ctx.strokeStyle = "rgba(255,255,255,0.06)";
    ctx.lineWidth = lw;
    ctx.lineCap = "round";
    ctx.stroke();

    // Colored segments
    const segments = [
      { max: 50,  color: "#10b981" },
      { max: 100, color: "#f59e0b" },
      { max: 150, color: "#f97316" },
      { max: 200, color: "#ef4444" },
      { max: 300, color: "#a78bfa" },
    ];
    const totalArc = Math.PI * 1.5;
    const startAngle = Math.PI * 0.75;
    let prevEnd = 0;

    for (const seg of segments) {
      const segFrac = Math.min(Math.max(value - prevEnd, 0), seg.max - prevEnd) / max;
      const arcLen = totalArc * ((seg.max - Math.max(prevEnd, 0)) / max);
      const segStart = startAngle + totalArc * (prevEnd / max);
      const segEnd   = segStart + arcLen;

      // Draw segment bg
      ctx.beginPath();
      ctx.arc(cx, cy, r, segStart, segEnd);
      ctx.strokeStyle = seg.color + "22";
      ctx.lineWidth = lw;
      ctx.lineCap = "round";
      ctx.stroke();

      // Draw fill up to value
      if (value > prevEnd) {
        const fillEnd = segStart + totalArc * (Math.min(value, seg.max) - prevEnd) / max;
        ctx.beginPath();
        ctx.arc(cx, cy, r, segStart, fillEnd);
        const grad = ctx.createLinearGradient(0, 0, w, h);
        grad.addColorStop(0, seg.color + "cc");
        grad.addColorStop(1, seg.color);
        ctx.strokeStyle = grad;
        ctx.lineWidth = lw;
        ctx.lineCap = "round";
        ctx.stroke();
      }
      prevEnd = seg.max;
    }

    // Glow on needle dot
    const pct = Math.min(value / max, 1);
    const angle = Math.PI * 0.75 + pct * Math.PI * 1.5;
    const nx = cx + r * Math.cos(angle);
    const ny = cy + r * Math.sin(angle);
    ctx.beginPath();
    ctx.arc(nx, ny, lw * 0.7, 0, Math.PI * 2);
    ctx.fillStyle = info.color;
    ctx.shadowColor = info.color;
    ctx.shadowBlur = 14;
    ctx.fill();
    ctx.shadowBlur = 0;
  }, [value, max, size, info.color]);

  return (
    <div style={{ position: "relative", width: size, height: size, margin: "0 auto" }}>
      <canvas ref={canvasRef} style={{ position: "absolute", top: 0, left: 0 }} />
      <div style={{
        position: "absolute", inset: 0,
        display: "flex", flexDirection: "column",
        alignItems: "center", justifyContent: "center",
      }}>
        <div style={{
          fontSize: size * 0.2,
          fontWeight: 800,
          lineHeight: 1,
          color: info.color,
          textShadow: `0 0 20px ${info.color}55`,
        }}>
          {value > 0 ? Math.round(value) : "—"}
        </div>
        <div style={{ fontSize: size * 0.065, color: "var(--muted)", marginTop: "3px", textTransform: "uppercase", letterSpacing: "0.06em" }}>
          AQI ppm
        </div>
      </div>
    </div>
  );
}
