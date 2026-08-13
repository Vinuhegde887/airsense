"use client";
import { useEffect, useRef } from "react";
import { RouteAssessment } from "@/lib/routeRisk";
import { sensorNodes, getRiskStatus } from "@/lib/routeRisk";
import "leaflet/dist/leaflet.css";

import { useAppStore } from "@/store/appStore";

interface Props {
  routes: RouteAssessment[];
  selectedRouteId: string;
  onSelectRoute: (id: string) => void;
}

export default function LeafletRouteMap({ routes, selectedRouteId, onSelectRoute }: Props) {
  const mapRef = useRef<HTMLDivElement>(null);
  const leafletRef = useRef<typeof import("leaflet") | null>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const mapObjRef = useRef<any>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const layerRef = useRef<any>(null);

  const { simulationEnabled, simulatedNodes } = useAppStore();
  const nodesToUse = simulationEnabled ? simulatedNodes : sensorNodes;

  useEffect(() => {
    let isMounted = true;
    import("leaflet").then((L) => {
      if (!isMounted || !mapRef.current) return;
      leafletRef.current = L;

      // Fix default icons
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      delete (L.Icon.Default.prototype as any)._getIconUrl;
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
        iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
        shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
      });

      // Initialize Map
      if (!mapObjRef.current) {
        const map = L.map(mapRef.current!, { zoomControl: false }).setView([12.9716, 77.5946], 12);
        L.control.zoom({ position: "topright" }).addTo(map);
        mapObjRef.current = map;

        L.tileLayer("https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png", {
          attribution: "© OpenStreetMap © CARTO",
          maxZoom: 19,
        }).addTo(map);
      }

      const map = mapObjRef.current;

      // Initialize or Clear LayerGroup
      if (layerRef.current) {
        layerRef.current.clearLayers();
      } else {
        layerRef.current = L.layerGroup().addTo(map);
      }

      const lg = layerRef.current;

      // 1. Draw Routes
      routes.forEach((route) => {
        const isSelected = route.id === selectedRouteId;
        const latlngs = route.path.map((p) => [p.lat, p.lng] as [number, number]);

        const polyline = L.polyline(latlngs, {
          color: route.color,
          weight: isSelected ? 5.5 : 3.0,
          opacity: isSelected ? 0.95 : 0.38,
          lineCap: "round",
          lineJoin: "round",
        }).addTo(lg);

        // Click on route path to select it
        polyline.on("click", () => {
          onSelectRoute(route.id);
        });

        // Optional hover effect
        polyline.on("mouseover", () => {
          polyline.setStyle({ weight: isSelected ? 6.5 : 4.5, opacity: 0.8 });
        });
        polyline.on("mouseout", () => {
          polyline.setStyle({ weight: isSelected ? 5.5 : 3.0, opacity: isSelected ? 0.95 : 0.38 });
        });
      });

      // 2. Draw Sensor Nodes
      nodesToUse.forEach((node) => {
        const score = Math.round(
          node.pm25 * 0.34 + node.pm10 * 0.12 + node.co * 7 + node.no2 * 0.24 + node.pollen * 0.12
        );
        const risk = getRiskStatus(score);
        const isMatched = routes.some((r) => r.id === selectedRouteId && r.nodeIds.includes(node.id));

        const icon = L.divIcon({
          html: `<div style="
            width: ${isMatched ? "18px" : "14px"};
            height: ${isMatched ? "18px" : "14px"};
            border-radius: 50%;
            background: ${risk.color};
            border: 2px solid #fff;
            box-shadow: 0 0 ${isMatched ? "10px" : "4px"} ${risk.color};
            transition: all 0.2s;
          "></div>`,
          iconSize: isMatched ? [18, 18] : [14, 14],
          iconAnchor: isMatched ? [9, 9] : [7, 7],
          className: "",
        });

        L.marker([node.lat, node.lng], { icon })
          .bindPopup(`
            <div style="font-family:Inter,sans-serif;font-size:0.78rem;">
              <strong>📡 Node: ${node.name}</strong><br/>
              Area: ${node.area}<br/>
              <hr style="margin:4px 0; border-color:#eee;" />
              PM2.5: <b>${node.pm25} µg/m³</b><br/>
              Pollen: <b>${node.pollen}/100</b><br/>
              AQI Score: <span style="color:${risk.color};font-weight:bold;">${score} (${risk.status})</span>
            </div>
          `)
          .addTo(lg);
      });

      // 3. Fit Map Bounds
      const allPts = routes.flatMap((r) => r.path);
      if (allPts.length > 0) {
        const bounds = L.latLngBounds(allPts.map((p) => [p.lat, p.lng]));
        map.fitBounds(bounds, { padding: [30, 30] });
      }

      setTimeout(() => map.invalidateSize(), 150);
    });

    return () => {
      isMounted = false;
    };
  }, [routes, selectedRouteId, onSelectRoute, simulationEnabled, simulatedNodes]);

  return <div ref={mapRef} style={{ height: "100%", width: "100%", background: "#0f1629", zIndex: 1 }} />;
}
