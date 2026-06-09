import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const lat = req.nextUrl.searchParams.get("lat") || "12.9716";
  const lon = req.nextUrl.searchParams.get("lon") || "77.5946";
  const apiKey = process.env.OPENWEATHER_API_KEY || "demo";

  try {
    // Use Open-Meteo (free, no key needed) as primary
    const meteoUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,wind_speed_10m,wind_direction_10m,surface_pressure,visibility,weather_code&wind_speed_unit=kmh`;

    const res = await fetch(meteoUrl, { next: { revalidate: 600 } });
    if (!res.ok) throw new Error("meteo fail");
    const json = await res.json();
    const c = json.current;

    // Map WMO weather codes to descriptions
    const wmoDesc: Record<number, string> = {
      0: "Clear sky", 1: "Mainly clear", 2: "Partly cloudy", 3: "Overcast",
      45: "Foggy", 48: "Icy fog", 51: "Light drizzle", 53: "Moderate drizzle",
      55: "Dense drizzle", 61: "Slight rain", 63: "Moderate rain", 65: "Heavy rain",
      71: "Slight snow", 73: "Moderate snow", 75: "Heavy snow",
      80: "Slight showers", 81: "Moderate showers", 82: "Violent showers",
      95: "Thunderstorm", 99: "Thunderstorm with hail",
    };

    return NextResponse.json({
      temp:        Math.round(c.temperature_2m),
      humidity:    c.relative_humidity_2m,
      windSpeed:   Math.round(c.wind_speed_10m),
      windDeg:     c.wind_direction_10m,
      description: wmoDesc[c.weather_code] || "Unknown",
      icon:        weatherIcon(c.weather_code),
      feels_like:  Math.round(c.apparent_temperature),
      pressure:    Math.round(c.surface_pressure),
      visibility:  Math.round((c.visibility || 10000) / 1000),
    });
  } catch {
    // Fallback to OpenWeatherMap if key provided
    if (apiKey && apiKey !== "demo") {
      try {
        const owmRes = await fetch(
          `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${apiKey}`,
          { next: { revalidate: 600 } }
        );
        const owm = await owmRes.json();
        return NextResponse.json({
          temp:        Math.round(owm.main.temp),
          humidity:    owm.main.humidity,
          windSpeed:   Math.round(owm.wind.speed * 3.6),
          windDeg:     owm.wind.deg,
          description: owm.weather[0].description,
          icon:        owm.weather[0].icon,
          feels_like:  Math.round(owm.main.feels_like),
          pressure:    owm.main.pressure,
          visibility:  Math.round((owm.visibility || 10000) / 1000),
        });
      } catch { /* fall through */ }
    }
    return NextResponse.json({ error: "Weather unavailable" }, { status: 503 });
  }
}

function weatherIcon(code: number): string {
  if (code === 0 || code === 1) return "☀️";
  if (code === 2)               return "⛅";
  if (code === 3)               return "☁️";
  if (code <= 48)               return "🌫️";
  if (code <= 55)               return "🌦️";
  if (code <= 65)               return "🌧️";
  if (code <= 77)               return "❄️";
  if (code <= 82)               return "🌦️";
  return "⛈️";
}
