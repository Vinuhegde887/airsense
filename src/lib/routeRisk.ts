export interface RouteAssessment {
  id: string;
  name: string;
  path: { lat: number; lng: number }[];
  color: string;
  nodeIds: string[];
  riskLevel: "Low" | "Moderate" | "High" | "Very High";
  score: number;
}

export interface SensorNode {
  id: string;
  name: string;
  area: string;
  lat: number;
  lng: number;
  pm25: number;
  pm10: number;
  co: number;
  no2: number;
  pollen: number;
}

export const sensorNodes: SensorNode[] = [
  {
    id: "n1",
    name: "Koramangala",
    area: "South Bangalore",
    lat: 12.9352,
    lng: 77.6245,
    pm25: 45,
    pm10: 65,
    co: 0.8,
    no2: 35,
    pollen: 42,
  },
  {
    id: "n2",
    name: "Indiranagar",
    area: "East Bangalore",
    lat: 13.0013,
    lng: 77.6433,
    pm25: 38,
    pm10: 55,
    co: 0.6,
    no2: 28,
    pollen: 35,
  },
  {
    id: "n3",
    name: "Whitefield",
    area: "East Bangalore",
    lat: 12.9698,
    lng: 77.7499,
    pm25: 52,
    pm10: 72,
    co: 1.2,
    no2: 42,
    pollen: 48,
  },
  {
    id: "n4",
    name: "MG Road",
    area: "Central Bangalore",
    lat: 12.9716,
    lng: 77.5946,
    pm25: 48,
    pm10: 68,
    co: 0.9,
    no2: 38,
    pollen: 45,
  },
  {
    id: "n5",
    name: "Hebbal",
    area: "North Bangalore",
    lat: 13.0017,
    lng: 77.5892,
    pm25: 55,
    pm10: 78,
    co: 1.1,
    no2: 41,
    pollen: 50,
  },
];

export function getRiskStatus(score: number) {
  if (score < 100) {
    return { status: "Low", color: "#00e400", level: "Low" as const };
  } else if (score < 200) {
    return { status: "Moderate", color: "#ffff00", level: "Moderate" as const };
  } else if (score < 300) {
    return { status: "High", color: "#ff7e00", level: "High" as const };
  } else if (score < 400) {
    return { status: "Very High", color: "#ff0000", level: "Very High" as const };
  } else {
    return { status: "Hazardous", color: "#7e0023", level: "Very High" as const };
  }
}

// Location database with coordinates
export const locations: Record<string, { lat: number; lng: number }> = {
  "MG Road Bengaluru": { lat: 12.9716, lng: 77.5946 },
  "MG Road": { lat: 12.9716, lng: 77.5946 },
  "Koramangala": { lat: 12.9352, lng: 77.6245 },
  "Indiranagar": { lat: 13.0013, lng: 77.6433 },
  "Whitefield": { lat: 12.9698, lng: 77.7499 },
  "Hebbal": { lat: 13.0017, lng: 77.5892 },
  "Lalbagh Botanical Garden": { lat: 12.9352, lng: 77.5915 },
  "Lalbagh": { lat: 12.9352, lng: 77.5915 },
  "Cubbon Park": { lat: 12.9896, lng: 77.5965 },
  "Bannerghatta": { lat: 12.8359, lng: 77.6497 },
  "Electronic City": { lat: 12.8395, lng: 77.6771 },
  "Jayanagar": { lat: 12.9352, lng: 77.6096 },
  "BTM Layout": { lat: 12.9179, lng: 77.6101 },
  "HSR Layout": { lat: 12.9352, lng: 77.6342 },
};

function getDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function getClosestNodes(lat: number, lng: number, maxDist: number = 2): SensorNode[] {
  return sensorNodes
    .map(node => ({
      node,
      dist: getDistance(lat, lng, node.lat, node.lng),
    }))
    .filter(({ dist }) => dist <= maxDist)
    .sort((a, b) => a.dist - b.dist)
    .map(({ node }) => node);
}

function calculateRoutePollution(nodeIds: string[]): number {
  let total = 0;
  nodeIds.forEach(id => {
    const node = sensorNodes.find(n => n.id === id);
    if (node) {
      const score = Math.round(
        node.pm25 * 0.34 + node.pm10 * 0.12 + node.co * 7 + node.no2 * 0.24 + node.pollen * 0.12
      );
      total += score;
    }
  });
  return Math.round(total / Math.max(nodeIds.length, 1));
}

function generateIntermediatePoints(
  start: { lat: number; lng: number },
  end: { lat: number; lng: number },
  offsetLat: number = 0,
  offsetLng: number = 0
): { lat: number; lng: number }[] {
  const latDiff = end.lat - start.lat;
  const lngDiff = end.lng - start.lng;
  return [
    start,
    {
      lat: start.lat + latDiff * 0.25 + offsetLat,
      lng: start.lng + lngDiff * 0.25 + offsetLng,
    },
    {
      lat: start.lat + latDiff * 0.5 + offsetLat * 0.5,
      lng: start.lng + lngDiff * 0.5 + offsetLng * 0.5,
    },
    {
      lat: start.lat + latDiff * 0.75 + offsetLat,
      lng: start.lng + lngDiff * 0.75 + offsetLng,
    },
    end,
  ];
}

export function generateDynamicRoutes(
  sourceName: string,
  destName: string,
  _userProfile: string = "General"
): RouteAssessment[] {
  const source = locations[sourceName] || { lat: 12.9716, lng: 77.5946 };
  const dest = locations[destName] || { lat: 13.0013, lng: 77.6433 };

  const routeVariants = [];

  // Route 1: Direct route (slightly north)
  const route1Path = generateIntermediatePoints(source, dest, 0.005, 0.003);
  const route1Nodes = new Set<string>();
  route1Path.forEach(p => {
    getClosestNodes(p.lat, p.lng).forEach(n => route1Nodes.add(n.id));
  });
  const route1Score = calculateRoutePollution(Array.from(route1Nodes));

  // Route 2: Southern bypass
  const route2Path = generateIntermediatePoints(source, dest, -0.008, 0.004);
  const route2Nodes = new Set<string>();
  route2Path.forEach(p => {
    getClosestNodes(p.lat, p.lng).forEach(n => route2Nodes.add(n.id));
  });
  const route2Score = calculateRoutePollution(Array.from(route2Nodes));

  // Route 3: Northern bypass
  const route3Path = generateIntermediatePoints(source, dest, 0.008, 0.005);
  const route3Nodes = new Set<string>();
  route3Path.forEach(p => {
    getClosestNodes(p.lat, p.lng).forEach(n => route3Nodes.add(n.id));
  });
  const route3Score = calculateRoutePollution(Array.from(route3Nodes));

  const routes = [
    {
      id: "r1",
      name: `${sourceName} → ${destName} (Direct)`,
      path: route1Path,
      nodeIds: Array.from(route1Nodes),
      score: route1Score,
    },
    {
      id: "r2",
      name: `${sourceName} → ${destName} (South Route)`,
      path: route2Path,
      nodeIds: Array.from(route2Nodes),
      score: route2Score,
    },
    {
      id: "r3",
      name: `${sourceName} → ${destName} (North Route)`,
      path: route3Path,
      nodeIds: Array.from(route3Nodes),
      score: route3Score,
    },
  ];

  return routes
    .map(route => ({
      ...route,
      color: route.score < 150 ? "#00e400" : route.score < 250 ? "#ffff00" : route.score < 350 ? "#ff7e00" : "#ff0000",
      riskLevel:
        route.score < 100 ? ("Low" as const)
        : route.score < 200 ? ("Moderate" as const)
        : route.score < 300 ? ("High" as const)
        : ("Very High" as const),
    }))
    .sort((a, b) => a.score - b.score);
}

export const sampleRoutes: RouteAssessment[] = generateDynamicRoutes(
  "MG Road Bengaluru",
  "Lalbagh Botanical Garden"
);
