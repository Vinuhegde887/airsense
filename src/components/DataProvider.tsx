"use client";
import { useEffect } from "react";
import { useFirebaseData } from "@/hooks/useFirebaseData";
import { useAppStore } from "@/store/appStore";
import { WeatherData, UserProfile } from "@/lib/types";
import { onAuthStateChanged } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { auth, store } from "@/lib/firebase";

export default function DataProvider({ children }: { children: React.ReactNode }) {
  useFirebaseData(); // starts Firebase listeners

  const { latest, setWeather, setUser } = useAppStore();

  // ── Restore auth session on page refresh ──────────────────────────────────
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        try {
          const snap = await getDoc(doc(store, "users", firebaseUser.uid));
          if (snap.exists()) {
            setUser(snap.data() as UserProfile);
          } else {
            setUser({
              uid: firebaseUser.uid,
              email: firebaseUser.email || "",
              displayName: firebaseUser.displayName || firebaseUser.email || "User",
              allergies: [],
              savedLocations: [],
              createdAt: Date.now(),
            });
          }
        } catch {
          // Firestore unavailable — use auth info only
          setUser({
            uid: firebaseUser.uid,
            email: firebaseUser.email || "",
            displayName: firebaseUser.displayName || "User",
            allergies: [],
            savedLocations: [],
            createdAt: Date.now(),
          });
        }
      } else {
        setUser(null);
      }
    });
    return () => unsub();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Fetch weather whenever lat/lng changes
  useEffect(() => {
    if (!latest) return;
    const lat = latest.lat || 12.9716;
    const lon = latest.lng || 77.5946;

    fetch(`/api/weather?lat=${lat}&lon=${lon}`)
      .then((r) => r.json())
      .then((w) => {
        if (w && !w.error) setWeather(w as WeatherData);
      })
      .catch(() => {});
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [latest?.lat, latest?.lng]);

  return <>{children}</>;
}
