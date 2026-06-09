"use client";
import { useEffect, useRef } from "react";
import { SensorReading, HistoryEntry } from "@/lib/types";
import { classifyAQI } from "@/lib/aqi";
import "leaflet/dist/leaflet.css";

interface Props {
  latest: SensorReading | null;
  history: HistoryEntry[];
  showRegional?: boolean;
}

export default function LeafletMap({ latest, history, showRegional }: Props) {
  const mapRef    = useRef<HTMLDivElement>(null);
  const leafletRef = useRef<typeof import("leaflet") | null>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const mapObjRef  = useRef<any>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const layerRef   = useRef<any>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const waqiLayerRef = useRef<any>(null);

  const lat = latest?.lat || 12.9716;
  const lng = latest?.lng || 77.5946;

  useEffect(() => {
    let isMounted = true;
    import("leaflet").then((L) => {
      if (!isMounted || !mapRef.current) return;
      leafletRef.current = L;

      // Fix default icon
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      delete (L.Icon.Default.prototype as any)._getIconUrl;
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
        iconUrl:       "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
        shadowUrl:     "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
      });

      if (!mapObjRef.current) {
        const map = L.map(mapRef.current!, { zoomControl: false, scrollWheelZoom: false }).setView([lat, lng], showRegional ? 6 : 14);
        L.control.zoom({ position: 'topright' }).addTo(map);
        mapObjRef.current = map;

        L.tileLayer("https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png", {
          attribution: "© OpenStreetMap © CARTO",
          maxZoom: 19,
        }).addTo(map);
      } else {
        // Only set view if not showing regional to avoid jumpy map
        if (!showRegional) mapObjRef.current.setView([lat, lng], 14);
      }

      // Clear old layers
      if (layerRef.current) layerRef.current.clearLayers();
      else layerRef.current = L.layerGroup().addTo(mapObjRef.current);

      const map = mapObjRef.current;
      const lg  = layerRef.current;

      // History heatmap circles
      history.slice(-30).forEach((h) => {
        const aqi  = parseFloat(String(h.aqi_ppm)) || 0;
        const info = classifyAQI(aqi);
        const hlat = h.lat || lat;
        const hlng = h.lng || lng;
        L.circleMarker([hlat, hlng], {
          radius: 8,
          fillColor: info.color,
          color: info.color,
          weight: 1,
          opacity: 0.6,
          fillOpacity: 0.35,
        })
          .bindPopup(`<b>AQI: ${aqi.toFixed(1)} ppm</b><br>PM2.5: ${h.pm2_5} µg/m³<br>Temp: ${h.temperature?.toFixed(1)}°C`)
          .addTo(lg);
      });

      // Main sensor marker
      if (latest) {
        const aqi  = classifyAQI(latest.aqi_ppm || 0);
        const icon = L.divIcon({
          html: `<div style="
            width:20px;height:20px;border-radius:50%;
            background:${aqi.color};border:3px solid #fff;
            box-shadow:0 0 16px ${aqi.color}, 0 0 32px ${aqi.color}66;
          "></div>`,
          iconSize:   [20, 20],
          iconAnchor: [10, 10],
          className:  "",
        });
        L.marker([lat, lng], { icon })
          .bindPopup(`
            <div style="font-family:Inter,sans-serif;min-width:160px">
              <b>📡 Air Sensor</b><br>
              <hr style="border-color:#333;margin:4px 0">
              AQI: <b>${(latest.aqi_ppm || 0).toFixed(1)} ppm</b> — ${aqi.label}<br>
              PM2.5: ${latest.pm2_5} µg/m³<br>
              Temp: ${(latest.temperature || 0).toFixed(1)}°C<br>
              CO: ${(latest.co_ppm || 0).toFixed(1)} ppm
            </div>
          `)
          .addTo(lg)
          .openPopup();

        // Pulse circle
        L.circle([lat, lng], { radius: 400, color: aqi.color, fillColor: aqi.color, fillOpacity: 0.06, weight: 1 }).addTo(lg);
      }

      // Trigger map resize
      setTimeout(() => map.invalidateSize(), 200);
    });

    return () => { isMounted = false; };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [latest, history.length]);

  // Handle toggling regional WAQI layer
  useEffect(() => {
    if (!leafletRef.current || !mapObjRef.current) return;
    const L = leafletRef.current;
    const map = mapObjRef.current;

    if (showRegional) {
      if (!waqiLayerRef.current) {
        waqiLayerRef.current = L.tileLayer("https://tiles.waqi.info/tiles/usepa-aqi/{z}/{x}/{y}.png?token=9e1b2f0a82b9dc39097e3a3f5a28f4cc14400e93", {
          attribution: "Air Quality Tiles © WAQI",
          opacity: 0.9,
          zIndex: 10
        });
      }
      if (!map.hasLayer(waqiLayerRef.current)) {
        waqiLayerRef.current.addTo(map);
      }
      // Zoom out to see regional map
      map.setZoom(6);
    } else {
      if (waqiLayerRef.current && map.hasLayer(waqiLayerRef.current)) {
        map.removeLayer(waqiLayerRef.current);
      }
      // Zoom back in to local sensor
      map.setZoom(14);
      map.setView([lat, lng]);
    }
  }, [showRegional, lat, lng]);

  return (
    <div ref={mapRef} style={{ height: "100%", width: "100%", background: "#0f1629", zIndex: 1 }} />
  );
}
