// Types for sensor readings from Firebase
export interface SensorReading {
  temperature: number;
  humidity: number;
  co_ppm: number;
  aqi_ppm: number;
  co_raw: number;
  mq135_raw: number;
  pm1_0: number;
  pm2_5: number;
  pm10: number;
  lat: number;
  lng: number;
  timestamp: number;
}

export interface HistoryEntry extends SensorReading {
  id: string;
}

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  allergies: string[];
  savedLocations: SavedLocation[];
  createdAt: number;
}

export interface SavedLocation {
  id: string;
  name: string;
  lat: number;
  lng: number;
}

export interface WeatherData {
  temp: number;
  humidity: number;
  windSpeed: number;
  windDeg: number;
  description: string;
  icon: string;
  feels_like: number;
  pressure: number;
  visibility: number;
  uvi?: number;
}

export interface PollenRisk {
  level: "Low" | "Moderate" | "High" | "Very High";
  score: number;
  color: string;
  triggers: string[];
}

export interface AIInsight {
  summary: string;
  healthAdvice: string[];
  prediction: string;
  riskFactors: string[];
}
