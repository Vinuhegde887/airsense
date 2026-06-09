// AQI breakpoints & classification
export interface AQIInfo {
  label: string;
  description: string;
  color: string;
  badgeClass: string;
  level: number; // 0-4
}

export function classifyAQI(ppm: number): AQIInfo {
  if (ppm < 50)  return { label: "Good",                  description: "Air quality is excellent — ideal for outdoor activities!",              color: "#10b981", badgeClass: "aqi-good", level: 0 };
  if (ppm < 100) return { label: "Moderate",              description: "Acceptable quality. Unusually sensitive people should reduce exertion.", color: "#f59e0b", badgeClass: "aqi-mod",  level: 1 };
  if (ppm < 150) return { label: "Unhealthy (Sensitive)", description: "Sensitive groups may experience health effects.",                        color: "#f97316", badgeClass: "aqi-uhs", level: 2 };
  if (ppm < 200) return { label: "Unhealthy",             description: "Everyone may experience health effects. Sensitive groups — avoid outdoors.", color: "#ef4444", badgeClass: "aqi-uh",  level: 3 };
  return               { label: "Hazardous",              description: "Health emergency! Stay indoors and avoid all physical activity outdoors.", color: "#a78bfa", badgeClass: "aqi-haz", level: 4 };
}

// PM2.5 AQI scale (US EPA)
export function pm25ToAQI(pm25: number): number {
  if (pm25 < 0)   return 0;
  if (pm25 < 12)  return lerp(0,   50,  pm25, 0, 12);
  if (pm25 < 35.4)return lerp(51,  100, pm25, 12.1, 35.4);
  if (pm25 < 55.4)return lerp(101, 150, pm25, 35.5, 55.4);
  if (pm25 < 150.4)return lerp(151, 200, pm25, 55.5, 150.4);
  if (pm25 < 250.4)return lerp(201, 300, pm25, 150.5, 250.4);
  return lerp(301, 500, pm25, 250.5, 500.4);
}

function lerp(aqiLow: number, aqiHigh: number, pm: number, pmLow: number, pmHigh: number): number {
  return Math.round(((aqiHigh - aqiLow) / (pmHigh - pmLow)) * (pm - pmLow) + aqiLow);
}

export function formatUptime(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  if (h > 0) return `${h}h ${m}m`;
  if (m > 0) return `${m}m ${s}s`;
  return `${s}s`;
}

export function fmt(v: number | undefined | null, decimals = 1): string {
  if (v === undefined || v === null || v === -1) return "—";
  return parseFloat(String(v)).toFixed(decimals);
}

export function safeNum(v: unknown): number | null {
  const n = parseFloat(String(v));
  if (isNaN(n) || n === -1) return null;
  return n;
}
