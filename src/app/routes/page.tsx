"use client";
import { useState, useEffect } from "react";
import dynamic from "next/dynamic";
import { sensorNodes, generateDynamicRoutes, RouteAssessment } from "@/lib/routeRisk";
import { AlertCircle, Wind, TrendingDown, CheckCircle2, AlertTriangle, Zap } from "lucide-react";

const LeafletRouteMap = dynamic(() => import("@/components/LeafletRouteMap"), {
  ssr: false,
  loading: () => (
    <div style={{ height: "400px", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--muted)", fontSize: "0.85rem" }}>
      Loading map…
    </div>
  ),
});

const userProfiles = ["General", "Asthma-sensitive", "Elderly", "Child", "Athlete"];

const recommendations: Record<string, string[]> = {
  "General": ["Stay hydrated during travel", "Check air quality before departure", "Consider indoor air purifier at destination"],
  "Asthma-sensitive": ["Wear an N95 mask", "Carry rescue inhaler", "Keep vehicle windows closed near hotspots"],
  "Elderly": ["Avoid strenuous outdoor activities", "Take frequent breaks", "Stay in well-ventilated areas"],
  "Child": ["Keep child indoors during poor AQI", "Use child-safe N95 masks if travel necessary", "Ensure proper hydration"],
  "Athlete": ["Avoid intense outdoor training", "Reschedule high-intensity workouts", "Train indoors in air-conditioned facilities"]
};

export default function RoutesPage() {
  const [source, setSource] = useState("MG Road Bengaluru");
  const [destination, setDestination] = useState("Lalbagh Botanical Garden");
  const [userProfile, setUserProfile] = useState("Asthma-sensitive");
  const [routes, setRoutes] = useState<RouteAssessment[]>([]);
  const [selectedRouteId, setSelectedRouteId] = useState("");
  const [loading, setLoading] = useState(false);

  // Initialize with default routes
  useEffect(() => {
    const defaultRoutes = generateDynamicRoutes(source, destination, userProfile);
    setRoutes(defaultRoutes);
    setSelectedRouteId(defaultRoutes[0]?.id || "");
  }, []);

  const handleAnalyze = () => {
    setLoading(true);
    setTimeout(() => {
      const generatedRoutes = generateDynamicRoutes(source, destination, userProfile);
      setRoutes(generatedRoutes);
      setSelectedRouteId(generatedRoutes[0]?.id || "");
      setLoading(false);
    }, 500);
  };

  const selectedRoute = routes.find((r) => r.id === selectedRouteId);
  const bestRoute = routes.length > 0 ? routes[0] : null;
  const pollutionSavings = routes.length > 1 ? Math.round(((routes[routes.length - 1].score - routes[0].score) / routes[routes.length - 1].score) * 100) : 0;

  const cleanestLocations = sensorNodes
    .map(node => {
      const score = Math.round(node.pm25 * 0.34 + node.pm10 * 0.12 + node.co * 7 + node.no2 * 0.24 + node.pollen * 0.12);
      return { ...node, score };
    })
    .sort((a, b) => a.score - b.score)
    .slice(0, 3);

  return (
    <div style={{ padding: "20px", backgroundColor: "#0a0f1a", minHeight: "100vh" }}>
      {/* Header Section */}
      <div style={{ marginBottom: "24px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "8px" }}>
          <Wind size={20} style={{ color: "var(--accent)" }} />
          <span style={{ fontSize: "0.8rem", color: "var(--muted)", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em" }}>Real-time smart navigation</span>
        </div>
        <h1 style={{ fontSize: "2rem", fontWeight: 800, marginBottom: "8px" }}>Pollution-aware route recommendation</h1>
        <p style={{ color: "var(--muted)", fontSize: "0.9rem" }}>Enter any source and destination. The app calculates multiple routes and scores each based on nearby sensor-node pollutant and pollen levels.</p>
      </div>

      {/* Input Section */}
      <div className="glass" style={{
        padding: "20px",
        backdropFilter: "blur(12px)",
        background: "rgba(15, 23, 42, 0.8)",
        border: "1px solid rgba(255, 255, 255, 0.1)",
        borderRadius: "12px",
        marginBottom: "24px",
        display: "grid",
        gridTemplateColumns: "1fr 1fr 1fr 1fr",
        gap: "16px",
        alignItems: "end",
      }}>
        <div>
          <label style={{ display: "block", fontSize: "0.75rem", color: "var(--muted)", marginBottom: "6px", textTransform: "uppercase", letterSpacing: "0.05em" }}>Source</label>
          <input type="text" value={source} onChange={(e) => setSource(e.target.value)} placeholder="e.g., MG Road, Hebbal..." style={{ width: "100%", padding: "10px 12px", borderRadius: "8px", background: "rgba(255, 255, 255, 0.05)", border: "1px solid rgba(255, 255, 255, 0.1)", color: "var(--text)", fontSize: "0.9rem" }} />
        </div>
        <div>
          <label style={{ display: "block", fontSize: "0.75rem", color: "var(--muted)", marginBottom: "6px", textTransform: "uppercase", letterSpacing: "0.05em" }}>Destination</label>
          <input type="text" value={destination} onChange={(e) => setDestination(e.target.value)} placeholder="e.g., Lalbagh, Whitefield..." style={{ width: "100%", padding: "10px 12px", borderRadius: "8px", background: "rgba(255, 255, 255, 0.05)", border: "1px solid rgba(255, 255, 255, 0.1)", color: "var(--text)", fontSize: "0.9rem" }} />
        </div>
        <div>
          <label style={{ display: "block", fontSize: "0.75rem", color: "var(--muted)", marginBottom: "6px", textTransform: "uppercase", letterSpacing: "0.05em" }}>User Profile</label>
          <select value={userProfile} onChange={(e) => setUserProfile(e.target.value)} style={{ width: "100%", padding: "10px 12px", borderRadius: "8px", background: "rgba(255, 255, 255, 0.05)", border: "1px solid rgba(255, 255, 255, 0.1)", color: "var(--text)", fontSize: "0.9rem" }}>
            {userProfiles.map(p => <option key={p} value={p}>{p}</option>)}
          </select>
        </div>
        <button onClick={handleAnalyze} disabled={loading} style={{ padding: "10px 20px", borderRadius: "8px", background: loading ? "rgba(255, 255, 255, 0.1)" : "var(--accent)", border: "none", color: "white", fontWeight: 600, cursor: loading ? "not-allowed" : "pointer", fontSize: "0.9rem", opacity: loading ? 0.6 : 1 }}>
          {loading ? "Analyzing..." : "Analyze"}
        </button>
      </div>

      {/* Recommended Route Box */}
      {bestRoute && (
        <div style={{ padding: "20px", background: "linear-gradient(135deg, rgba(16, 185, 129, 0.1), rgba(56, 189, 248, 0.1))", border: "1px solid rgba(16, 185, 129, 0.3)", borderRadius: "12px", marginBottom: "24px", display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr auto", gap: "16px", alignItems: "center" }}>
          <div>
            <div style={{ fontSize: "0.75rem", color: "var(--muted)", marginBottom: "4px", textTransform: "uppercase", letterSpacing: "0.05em", display: "flex", alignItems: "center", gap: "4px" }}>
              <Zap size={12} style={{ color: "#10b981" }} />
              Recommended Route
            </div>
            <div style={{ fontSize: "1.1rem", fontWeight: 700 }}>{bestRoute.name.split(" → ")[1]}</div>
          </div>
          <div>
            <div style={{ fontSize: "0.75rem", color: "var(--muted)", marginBottom: "4px" }}>Pollution Score</div>
            <div style={{ fontSize: "1.4rem", fontWeight: 700, color: bestRoute.color }}>{bestRoute.score}</div>
          </div>
          <div>
            <div style={{ fontSize: "0.75rem", color: "var(--muted)", marginBottom: "4px" }}>Reduction vs Worst</div>
            <div style={{ fontSize: "1.4rem", fontWeight: 700, color: "#10b981" }}>{pollutionSavings}%</div>
          </div>
          <div>
            <div style={{ fontSize: "0.75rem", color: "var(--muted)", marginBottom: "4px" }}>Affected Nodes</div>
            <div style={{ fontSize: "1.2rem", fontWeight: 700 }}>{bestRoute.nodeIds.length}</div>
          </div>
          <div style={{ padding: "10px 16px", background: "rgba(16, 185, 129, 0.2)", border: "1px solid rgba(16, 185, 129, 0.3)", borderRadius: "8px", display: "flex", alignItems: "center", gap: "6px", color: "#10b981", fontSize: "0.9rem", fontWeight: 600 }}>
            <CheckCircle2 size={16} />
            {bestRoute.riskLevel}
          </div>
        </div>
      )}

      {/* Main Content Grid */}
      <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: "20px", marginBottom: "24px" }}>
        {/* Map Section */}
        <div className="glass" style={{ padding: "16px", backdropFilter: "blur(12px)", background: "rgba(15, 23, 42, 0.8)", border: "1px solid rgba(255, 255, 255, 0.1)", borderRadius: "12px", overflow: "hidden" }}>
          <h3 style={{ fontSize: "0.95rem", fontWeight: 700, marginBottom: "8px" }}>Actual Route Exposure Map</h3>
          <p style={{ fontSize: "0.75rem", color: "var(--muted)", marginBottom: "12px" }}>Multiple routes generated, matched to nearby pollution and pollen nodes</p>
          <div style={{ height: "400px", borderRadius: "8px", overflow: "hidden" }}>
            {routes.length > 0 ? (
              <LeafletRouteMap routes={routes} selectedRouteId={selectedRouteId} onSelectRoute={setSelectedRouteId} />
            ) : (
              <div style={{ height: "100%", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--muted)" }}>
                Loading routes...
              </div>
            )}
          </div>
        </div>

        {/* Right Panel */}
        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          {/* Route Comparison */}
          <div className="glass" style={{ padding: "16px", backdropFilter: "blur(12px)", background: "rgba(15, 23, 42, 0.8)", border: "1px solid rgba(255, 255, 255, 0.1)", borderRadius: "12px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
              <h3 style={{ fontSize: "0.9rem", fontWeight: 700 }}>Route Comparison</h3>
              <span style={{ fontSize: "0.7rem", color: "var(--accent)" }}>{routes.length} routes</span>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              {routes.map((route, idx) => (
                <div key={route.id} onClick={() => setSelectedRouteId(route.id)} style={{ padding: "10px 12px", background: selectedRouteId === route.id ? "rgba(56, 189, 248, 0.15)" : "rgba(255, 255, 255, 0.05)", border: selectedRouteId === route.id ? "1px solid rgba(56, 189, 248, 0.3)" : "1px solid rgba(255, 255, 255, 0.1)", borderRadius: "8px", cursor: "pointer", transition: "all 0.2s" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "4px" }}>
                    <div style={{ fontSize: "0.8rem", fontWeight: 600, display: "flex", alignItems: "center", gap: "6px" }}>
                      {idx === 0 && <Zap size={12} style={{ color: "#10b981" }} />}
                      Route {idx + 1}
                    </div>
                    <div style={{ fontSize: "0.85rem", fontWeight: 700, color: route.color }}>{route.score}</div>
                  </div>
                  <div style={{ fontSize: "0.7rem", color: "var(--muted)" }}>{route.nodeIds.length} nodes • {route.riskLevel}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Pollutant Levels */}
          {selectedRoute && (
            <div className="glass" style={{ padding: "16px", backdropFilter: "blur(12px)", background: "rgba(15, 23, 42, 0.8)", border: "1px solid rgba(255, 255, 255, 0.1)", borderRadius: "12px" }}>
              <h3 style={{ fontSize: "0.9rem", fontWeight: 700, marginBottom: "12px" }}>Route Pollution Profile</h3>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px" }}>
                <div style={{ padding: "10px", background: "rgba(255, 255, 255, 0.05)", borderRadius: "8px", textAlign: "center" }}>
                  <div style={{ fontSize: "0.7rem", color: "var(--muted)", marginBottom: "4px" }}>Pollution Score</div>
                  <div style={{ fontSize: "1.5rem", fontWeight: 700, color: selectedRoute.color }}>{selectedRoute.score}</div>
                </div>
                <div style={{ padding: "10px", background: "rgba(255, 255, 255, 0.05)", borderRadius: "8px", textAlign: "center" }}>
                  <div style={{ fontSize: "0.7rem", color: "var(--muted)", marginBottom: "4px" }}>Risk Level</div>
                  <div style={{ fontSize: "0.9rem", fontWeight: 700, color: selectedRoute.color }}>{selectedRoute.riskLevel}</div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Grid */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px", marginBottom: "24px" }}>
        {/* Cleanest Havens */}
        <div className="glass" style={{ padding: "16px", backdropFilter: "blur(12px)", background: "rgba(15, 23, 42, 0.8)", border: "1px solid rgba(255, 255, 255, 0.1)", borderRadius: "12px" }}>
          <h3 style={{ fontSize: "0.95rem", fontWeight: 700, marginBottom: "12px", display: "flex", alignItems: "center", gap: "6px" }}>
            <TrendingDown size={16} style={{ color: "#10b981" }} />
            Cleanest Air Havens
          </h3>
          <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            {cleanestLocations.map(loc => (
              <div key={loc.id} style={{ padding: "10px", background: "rgba(16, 185, 129, 0.05)", border: "1px solid rgba(16, 185, 129, 0.1)", borderRadius: "8px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "4px" }}>
                  <div style={{ fontWeight: 600, fontSize: "0.9rem" }}>{loc.name}</div>
                  <div style={{ fontSize: "0.85rem", fontWeight: 700, color: "#10b981" }}>AQI: {loc.score}</div>
                </div>
                <div style={{ fontSize: "0.75rem", color: "var(--muted)" }}>PM2.5: {loc.pm25} µg/m³</div>
              </div>
            ))}
          </div>
        </div>

        {/* Recommendations */}
        <div className="glass" style={{ padding: "16px", backdropFilter: "blur(12px)", background: "rgba(15, 23, 42, 0.8)", border: "1px solid rgba(255, 255, 255, 0.1)", borderRadius: "12px" }}>
          <h3 style={{ fontSize: "0.95rem", fontWeight: 700, marginBottom: "12px", display: "flex", alignItems: "center", gap: "6px" }}>
            <CheckCircle2 size={16} style={{ color: "var(--accent)" }} />
            {userProfile} Tips
          </h3>
          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            {recommendations[userProfile].map((rec, i) => (
              <div key={i} style={{ display: "flex", gap: "8px", fontSize: "0.85rem", color: "var(--text)" }}>
                <CheckCircle2 size={14} style={{ color: "var(--accent)", flexShrink: 0, marginTop: "2px" }} />
                <span>{rec}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Alerts Section */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px" }}>
        <div className="glass" style={{ padding: "16px", backdropFilter: "blur(12px)", background: "rgba(15, 23, 42, 0.8)", border: "1px solid rgba(255, 255, 255, 0.1)", borderRadius: "12px" }}>
          <h3 style={{ fontSize: "0.95rem", fontWeight: 700, marginBottom: "12px", display: "flex", alignItems: "center", gap: "6px" }}>
            <AlertTriangle size={16} style={{ color: "var(--muted)" }} />
            Route Alerts
          </h3>
          <div style={{ padding: "12px", background: "rgba(255, 255, 255, 0.05)", borderRadius: "8px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "8px", color: "var(--muted)", fontSize: "0.9rem" }}>
              <div style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#10b981" }} />
              {bestRoute ? `Best route has low pollution exposure. Safe to travel.` : "No routes generated yet"}
            </div>
          </div>
        </div>

        <div className="glass" style={{ padding: "16px", backdropFilter: "blur(12px)", background: "rgba(15, 23, 42, 0.8)", border: "1px solid rgba(255, 255, 255, 0.1)", borderRadius: "12px" }}>
          <h3 style={{ fontSize: "0.95rem", fontWeight: 700, marginBottom: "12px", display: "flex", alignItems: "center", gap: "6px" }}>
            <AlertCircle size={16} style={{ color: "var(--accent)" }} />
            Safety Guidelines
          </h3>
          <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
            <div style={{ display: "flex", gap: "6px", fontSize: "0.85rem", alignItems: "flex-start" }}>
              <span style={{ color: "var(--accent)", fontWeight: 700 }}>•</span>
              <span>Compare routes and select the cleanest option</span>
            </div>
            <div style={{ display: "flex", gap: "6px", fontSize: "0.85rem", alignItems: "flex-start" }}>
              <span style={{ color: "var(--accent)", fontWeight: 700 }}>•</span>
              <span>Use air recirculation near pollution hotspots</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
