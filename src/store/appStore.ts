import { create } from "zustand";
import { SensorReading, HistoryEntry, UserProfile, WeatherData, AIInsight } from "@/lib/types";
import { SensorNode } from "@/lib/routeRisk";

interface AppState {
  // Sensor data
  latest: SensorReading | null;
  history: HistoryEntry[];
  isLive: boolean;

  // Weather
  weather: WeatherData | null;

  // AI
  aiInsight: AIInsight | null;
  aiLoading: boolean;

  // Auth / Profile
  user: UserProfile | null;

  // UI
  sidebarOpen: boolean;
  activePage: string;

  // Simulation
  simulationEnabled: boolean;
  simulatedNodes: SensorNode[];

  // Actions
  setLatest: (data: SensorReading) => void;
  setHistory: (data: HistoryEntry[]) => void;
  setLive: (v: boolean) => void;
  setWeather: (w: WeatherData) => void;
  setAIInsight: (a: AIInsight | null) => void;
  setAILoading: (v: boolean) => void;
  setUser: (u: UserProfile | null) => void;
  setSidebarOpen: (v: boolean) => void;
  setActivePage: (p: string) => void;
  setSimulationEnabled: (v: boolean) => void;
  setSimulatedNodes: (nodes: SensorNode[]) => void;
}

export const useAppStore = create<AppState>((set) => ({
  latest: null,
  history: [],
  isLive: false,
  weather: null,
  aiInsight: null,
  aiLoading: false,
  user: null,
  sidebarOpen: true,
  activePage: "dashboard",
  simulationEnabled: false,
  simulatedNodes: [],

  setLatest:      (data) => set({ latest: data }),
  setHistory:     (data) => set({ history: data }),
  setLive:        (v)    => set({ isLive: v }),
  setWeather:     (w)    => set({ weather: w }),
  setAIInsight:   (a)    => set({ aiInsight: a }),
  setAILoading:   (v)    => set({ aiLoading: v }),
  setUser:        (u)    => set({ user: u }),
  setSidebarOpen: (v)    => set({ sidebarOpen: v }),
  setActivePage:  (p)    => set({ activePage: p }),
  setSimulationEnabled: (v) => set({ simulationEnabled: v }),
  setSimulatedNodes: (nodes) => set({ simulatedNodes: nodes }),
}));
