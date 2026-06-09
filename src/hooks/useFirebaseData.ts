"use client";
import { useEffect } from "react";
import { ref, onValue, off } from "firebase/database";
import { db } from "@/lib/firebase";
import { useAppStore } from "@/store/appStore";
import { SensorReading, HistoryEntry } from "@/lib/types";

export function useFirebaseData() {
  const { setLatest, setHistory, setLive } = useAppStore();

  useEffect(() => {
    const connRef  = ref(db, ".info/connected");
    const latestRef  = ref(db, "air_quality/latest");
    const historyRef = ref(db, "air_quality/history");

    // Connection status
    const unsubConn = onValue(connRef, (snap) => {
      setLive(!!snap.val());
    });

    // Latest reading
    const unsubLatest = onValue(latestRef, (snap) => {
      const val = snap.val() as SensorReading | null;
      if (val) setLatest(val);
    }, (err) => console.error("latest:", err));

    // History (last 50)
    const unsubHistory = onValue(historyRef, (snap) => {
      const raw = snap.val() as Record<string, SensorReading> | null;
      if (!raw) return;
      const entries: HistoryEntry[] = Object.entries(raw)
        .map(([id, v]) => ({ ...v, id }))
        .sort((a, b) => a.timestamp - b.timestamp)
        .slice(-50);
      setHistory(entries);
    }, (err) => console.error("history:", err));

    return () => {
      off(connRef);
      off(latestRef);
      off(historyRef);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
