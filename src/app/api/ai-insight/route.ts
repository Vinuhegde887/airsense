import { NextRequest, NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";

export async function POST(req: NextRequest) {
  // Parse body once — reused in catch for fallback
  let body: { latest?: unknown; history?: unknown; allergies?: string[]; weather?: unknown } = {};
  try {
    body = await req.json();
  } catch { /* ignore parse error */ }

  const { latest, history, allergies = [], weather } = body as {
    latest: Parameters<typeof generateFallback>[0];
    history: { aqi_ppm: number; pm2_5: number; temperature: number }[];
    allergies: string[];
    weather: { temp: number; description: string; windSpeed: number; humidity: number } | null;
  };

  try {

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(generateFallback(latest ?? null, history ?? [], allergies, weather ?? null));
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

    const recentTrend = history?.slice(-5).map((h: { aqi_ppm: number; pm2_5: number; temperature: number }) =>
      `AQI:${h.aqi_ppm?.toFixed(1)} PM2.5:${h.pm2_5} Temp:${h.temperature?.toFixed(1)}`
    ).join(" → ") || "No trend data";

    const prompt = `You are an environmental health AI assistant. Analyze this real-time air quality data and provide concise health insights.

CURRENT SENSOR READINGS:
- Temperature: ${latest?.temperature?.toFixed(1)}°C
- Humidity: ${latest?.humidity?.toFixed(1)}%
- CO Level: ${latest?.co_ppm?.toFixed(1)} ppm (MQ-7 sensor)
- Air Quality Index: ${latest?.aqi_ppm?.toFixed(1)} ppm (MQ-135)
- PM1.0: ${latest?.pm1_0} µg/m³
- PM2.5: ${latest?.pm2_5} µg/m³
- PM10: ${latest?.pm10} µg/m³

WEATHER: ${weather ? `${weather.temp}°C, ${weather.description}, Wind: ${weather.windSpeed} km/h, Humidity: ${weather.humidity}%` : "Not available"}

RECENT TREND (last 5 readings): ${recentTrend}

USER ALLERGIES: ${allergies.length > 0 ? allergies.join(", ") : "None registered"}

Respond ONLY with valid JSON in this exact format:
{
  "summary": "One sentence overall air quality assessment (max 25 words)",
  "healthAdvice": ["advice 1 (max 15 words)", "advice 2", "advice 3"],
  "prediction": "Short-term air quality trend prediction for next 1-2 hours (max 30 words)",
  "riskFactors": ["risk 1 (max 12 words)", "risk 2", "risk 3"]
}`;

    const result = await model.generateContent(prompt);
    const text = result.response.text().trim();
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error("No JSON in response");
    const parsed = JSON.parse(jsonMatch[0]);
    return NextResponse.json(parsed);
  } catch (err) {
    console.error("AI route error:", err);
    return NextResponse.json(generateFallback(latest ?? null, history ?? [], Array.isArray(allergies) ? allergies : [], weather ?? null));
  }
}

function generateFallback(
  latest: { aqi_ppm?: number; pm2_5?: number; pm10?: number; co_ppm?: number; temperature?: number; humidity?: number; pm1_0?: number } | null,
  history: any[],
  allergies: string[],
  weather: any
) {
  const aqi = latest?.aqi_ppm || 0;
  const pm25 = latest?.pm2_5 || 0;
  const pm10 = latest?.pm10 || 0;
  const co = latest?.co_ppm || 0;
  const temp = latest?.temperature || 0;
  const hum = latest?.humidity || 0;

  let summary = "";
  let prediction = "Conditions expected to remain relatively stable in the short term.";
  const healthAdvice: string[] = [];
  const riskFactors: string[] = [];

  // --- 1. Base AQI Analysis ---
  if (aqi < 50) {
    summary = `Air quality is excellent (AQI ${aqi.toFixed(0)}). Conditions are optimal for all outdoor activities.`;
    healthAdvice.push("Great time for outdoor exercise and opening windows.");
  } else if (aqi < 100) {
    summary = `Moderate air quality (AQI ${aqi.toFixed(0)}). Acceptable, but some pollutants may affect sensitive groups.`;
    healthAdvice.push("Sensitive individuals should limit prolonged heavy exertion.");
  } else if (aqi < 150) {
    summary = `Unhealthy air for sensitive groups (AQI ${aqi.toFixed(0)}). Caution advised for children and elderly.`;
    prediction = "Pollutant levels are elevated. Expect poor air quality to persist.";
    healthAdvice.push("Reduce heavy outdoor exertion.", "Keep windows closed to maintain indoor air quality.");
  } else {
    summary = `Hazardous air quality detected (AQI ${aqi.toFixed(0)}). Significant health risk for everyone.`;
    prediction = "Dangerous conditions likely to continue. Avoid outdoor exposure entirely.";
    healthAdvice.push("Stay indoors, close windows, and use an air purifier.", "Wear an N95 mask if going outside is unavoidable.");
  }

  // --- 2. Specific Pollutant Analysis ---
  if (pm25 > 15) {
    riskFactors.push(`PM2.5 levels (${pm25} µg/m³) exceed WHO 24h guidelines.`);
    if (aqi < 100) healthAdvice.push("Fine particulate matter is high; use a HEPA filter indoors.");
  }
  if (pm10 > 45) {
    riskFactors.push(`High coarse dust/PM10 levels (${pm10} µg/m³).`);
  }
  if (co > 9) {
    riskFactors.push(`Elevated Carbon Monoxide (${co.toFixed(1)} ppm) detected.`);
    healthAdvice.push("Check indoor gas appliances and ensure proper ventilation.");
  }

  // --- 3. Weather & Temperature Impacts ---
  if (temp > 32) {
    riskFactors.push("High temperatures increase risk of heat exhaustion.");
    healthAdvice.push("Stay hydrated and avoid direct sun exposure.");
  } else if (temp < 10 && temp > 0) {
    healthAdvice.push("Cold temperatures detected; dress warmly outdoors.");
  }

  // --- 4. Allergy Specific Analysis ---
  if (allergies.length > 0) {
    if (allergies.includes("Asthma")) {
      if (aqi > 50 || pm25 > 15) {
        riskFactors.push("Current AQI and PM2.5 levels may trigger Asthma symptoms.");
        healthAdvice.push("Keep your inhaler nearby and avoid strenuous activities.");
      }
    }
    if (allergies.includes("Rhinitis") || allergies.includes("Mold")) {
      if (hum > 70) {
        riskFactors.push(`High humidity (${hum.toFixed(0)}%) can promote mold and worsen rhinitis.`);
        healthAdvice.push("Consider using a dehumidifier indoors.");
      }
    }
    if (allergies.includes("Pollen")) {
      const windSpeed = weather?.windSpeed || 0;
      if (temp > 15 && hum < 50 && windSpeed > 10) {
        riskFactors.push("Dry, windy conditions are highly favorable for pollen spread.");
        healthAdvice.push("Keep windows closed to prevent pollen from entering.");
      }
    }
  }

  // --- 5. Trend Analysis (History) ---
  if (history && history.length >= 2) {
    const prevAqi = history[history.length - 2]?.aqi_ppm || aqi;
    if (aqi > prevAqi + 15) {
      prediction = "Air quality is deteriorating rapidly. Monitor closely.";
      riskFactors.push("AQI is spiking upwards.");
    } else if (aqi < prevAqi - 15) {
      prediction = "Air quality is improving compared to previous readings.";
    }
  }

  // --- Fallbacks for empty arrays ---
  if (healthAdvice.length === 0) healthAdvice.push("Maintain normal daily activities.");
  if (riskFactors.length === 0) riskFactors.push("No significant environmental risks currently detected.");

  // Return strictly 3 items max for UI consistency
  return { 
    summary, 
    healthAdvice: healthAdvice.slice(0, 3), 
    prediction, 
    riskFactors: riskFactors.slice(0, 3) 
  };
}
