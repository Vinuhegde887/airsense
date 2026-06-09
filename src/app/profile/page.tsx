"use client";
import { useState, useRef } from "react";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
} from "firebase/auth";
import { doc, setDoc, getDoc } from "firebase/firestore";
import { auth, store } from "@/lib/firebase";
import { useAppStore } from "@/store/appStore";
import { UserProfile } from "@/lib/types";
import { User, LogOut, Plus, Trash2, Shield, MapPin, AlertCircle, ExternalLink } from "lucide-react";

const ALLERGY_OPTIONS = [
  "Asthma", "Rhinitis", "Sinusitis", "Dust Allergy",
  "Pollen", "Mold", "Pet Dander", "Air Pollution Sensitivity",
];

/** Convert Firebase error codes into plain English */
function parseFirebaseError(raw: string): { msg: string; isConfig: boolean } {
  const code = raw.match(/\(([^)]+)\)/)?.[1] || "";
  const isConfig = code === "auth/configuration-not-found";
  const map: Record<string, string> = {
    "auth/configuration-not-found":
      "Email/Password sign-in is not enabled in your Firebase project. Go to Firebase Console → Authentication → Sign-in methods → enable Email/Password.",
    "auth/email-already-in-use":
      "This email is already registered. Switch to Sign In.",
    "auth/invalid-email": "Please enter a valid email address.",
    "auth/weak-password": "Password must be at least 6 characters.",
    "auth/user-not-found": "No account found with this email.",
    "auth/wrong-password": "Incorrect password. Please try again.",
    "auth/invalid-credential": "Incorrect email or password.",
    "auth/too-many-requests":
      "Too many failed attempts. Wait a moment and try again.",
    "auth/network-request-failed":
      "Network error. Check your internet connection.",
    "auth/user-disabled": "This account has been disabled.",
  };
  const msg =
    map[code] ||
    raw.replace("Firebase: ", "").replace(/\s*\([^)]+\)\.\s*$/, "").trim();
  return { msg, isConfig };
}

export default function ProfilePage() {
  const { user, setUser } = useAppStore();
  const [tab, setTab] = useState<"login" | "register">("login");
  const [email, setEmail]       = useState("");
  const [password, setPassword] = useState("");
  const [name, setName]         = useState("");
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState<{ msg: string; isConfig: boolean } | null>(null);
  const [success, setSuccess]   = useState<string | null>(null);
  const [newLoc, setNewLoc]     = useState("");
  const passwordRef = useRef<HTMLInputElement>(null);

  async function handleLogin() {
    if (!email || !password) { setError({ msg: "Please fill in email and password.", isConfig: false }); return; }
    setLoading(true); setError(null);
    try {
      const cred = await signInWithEmailAndPassword(auth, email, password);
      const snap = await getDoc(doc(store, "users", cred.user.uid));
      if (snap.exists()) {
        setUser(snap.data() as UserProfile);
      } else {
        const profile: UserProfile = {
          uid: cred.user.uid, email, displayName: cred.user.displayName || email,
          allergies: [], savedLocations: [], createdAt: Date.now(),
        };
        setUser(profile);
      }
      setSuccess("Logged in successfully!");
    } catch (e: unknown) {
      setError(parseFirebaseError((e as Error).message));
    } finally { setLoading(false); }
  }

  async function handleRegister() {
    if (!email || !password || !name) { setError({ msg: "Please fill in all fields.", isConfig: false }); return; }
    if (password.length < 6)          { setError({ msg: "Password must be at least 6 characters.", isConfig: false }); return; }
    setLoading(true); setError(null);
    try {
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      const profile: UserProfile = {
        uid: cred.user.uid, email, displayName: name,
        allergies: [], savedLocations: [], createdAt: Date.now(),
      };
      await setDoc(doc(store, "users", cred.user.uid), profile);
      setUser(profile);
      setSuccess("Account created! Welcome, " + name);
    } catch (e: unknown) {
      setError(parseFirebaseError((e as Error).message));
    } finally { setLoading(false); }
  }

  async function handleLogout() {
    await signOut(auth);
    setUser(null);
  }

  async function toggleAllergy(a: string) {
    if (!user) return;
    const currentAllergies = user.allergies || [];
    const updated = currentAllergies.includes(a)
      ? currentAllergies.filter(x => x !== a)
      : [...currentAllergies, a];
    const newProfile = { ...user, allergies: updated };
    setUser(newProfile);
    try {
      await setDoc(doc(store, "users", user.uid), newProfile, { merge: true });
    } catch (err: any) {
      console.error("Firestore save error:", err);
      alert("Failed to save. Please make sure Cloud Firestore is created in your Firebase Console and Security Rules allow read/write.");
      setUser(user); // Revert UI
    }
  }

  async function addLocation() {
    if (!user || !newLoc.trim()) return;
    const currentLocs = user.savedLocations || [];
    const loc = { id: Date.now().toString(), name: newLoc.trim(), lat: 12.9716, lng: 77.5946 };
    const newProfile = { ...user, savedLocations: [...currentLocs, loc] };
    setUser(newProfile);
    try {
      await setDoc(doc(store, "users", user.uid), newProfile, { merge: true });
      setNewLoc("");
    } catch (err: any) {
      console.error("Firestore save error:", err);
      alert("Failed to save location. Check your Firestore Security Rules.");
      setUser(user); // Revert
    }
  }

  async function removeLocation(id: string) {
    if (!user) return;
    const currentLocs = user.savedLocations || [];
    const newProfile = { ...user, savedLocations: currentLocs.filter(l => l.id !== id) };
    setUser(newProfile);
    try {
      await setDoc(doc(store, "users", user.uid), newProfile, { merge: true });
    } catch (err: any) {
      console.error("Firestore save error:", err);
      alert("Failed to remove location. Check your Firestore Security Rules.");
      setUser(user); // Revert
    }
  }

  const inputStyle: React.CSSProperties = {
    width: "100%", padding: "10px 14px",
    background: "rgba(255,255,255,0.05)",
    border: "1px solid var(--border)", borderRadius: "10px",
    color: "var(--text)", fontSize: "0.85rem",
    outline: "none", transition: "border-color 0.15s",
  };
  const btnPrimary: React.CSSProperties = {
    padding: "11px 22px", borderRadius: "10px", fontWeight: 600,
    fontSize: "0.85rem", cursor: loading ? "not-allowed" : "pointer",
    border: "none",
    background: "linear-gradient(135deg, var(--accent2), var(--accent))",
    color: "#fff", opacity: loading ? 0.65 : 1,
    width: "100%", marginTop: "6px", transition: "opacity 0.15s",
  };
  const btnSecondary: React.CSSProperties = {
    padding: "9px 18px", borderRadius: "10px", fontWeight: 500,
    fontSize: "0.82rem", cursor: "pointer",
    border: "1px solid var(--border)",
    background: "rgba(255,255,255,0.04)", color: "var(--muted)",
    display: "flex", alignItems: "center", gap: "6px", transition: "all 0.15s",
  };

  // ── Logged-in view ────────────────────────────────────────────────────────
  if (user) {
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>

        {/* Profile Header */}
        <div className="glass glow-border-blue" style={{ padding: "24px", display: "flex", alignItems: "center", gap: "18px" }}>
          <div style={{
            width: "60px", height: "60px", borderRadius: "50%",
            background: "linear-gradient(135deg, var(--accent), var(--accent2))",
            display: "grid", placeItems: "center", flexShrink: 0,
            fontSize: "1.5rem", fontWeight: 700, color: "#fff",
          }}>
            {user.displayName.charAt(0).toUpperCase()}
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: "1.1rem", fontWeight: 700 }}>{user.displayName}</div>
            <div style={{ fontSize: "0.8rem", color: "var(--muted)", marginTop: "2px" }}>{user.email}</div>
            <div style={{ fontSize: "0.72rem", color: "var(--muted)", marginTop: "4px" }}>
              Member since {new Date(user.createdAt).toLocaleDateString()}
            </div>
          </div>
          <button onClick={handleLogout} style={btnSecondary}>
            <LogOut size={14} /> Sign Out
          </button>
        </div>

        {/* Allergies */}
        <div className="glass" style={{ overflow: "hidden" }}>
          <div style={{ padding: "14px 18px", borderBottom: "1px solid var(--border)", display: "flex", alignItems: "center", gap: "10px" }}>
            <div style={{ width: "4px", height: "16px", borderRadius: "2px", background: "linear-gradient(180deg,var(--accent),var(--accent2))" }} />
            <span style={{ fontSize: "0.85rem", fontWeight: 600 }}>🫁 Allergy &amp; Sensitivity Profile</span>
          </div>
          <div style={{ padding: "18px" }}>
            <p style={{ fontSize: "0.78rem", color: "var(--muted)", marginBottom: "14px", lineHeight: 1.6 }}>
              Select conditions that apply to you. The AI page uses this to personalize health advice.
            </p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
              {ALLERGY_OPTIONS.map(a => {
                const active = user.allergies.includes(a);
                return (
                  <button
                    key={a}
                    onClick={() => toggleAllergy(a)}
                    style={{
                      padding: "7px 16px", borderRadius: "50px", fontSize: "0.8rem",
                      fontWeight: active ? 600 : 400, cursor: "pointer",
                      background: active ? "rgba(56,189,248,0.15)" : "rgba(255,255,255,0.04)",
                      border: active ? "1px solid rgba(56,189,248,0.3)" : "1px solid var(--border)",
                      color: active ? "var(--accent)" : "var(--muted)",
                      transition: "all 0.15s",
                      display: "flex", alignItems: "center", gap: "5px",
                    }}
                  >
                    {active && <Shield size={11} />} {a}
                  </button>
                );
              })}
            </div>
            {user.allergies.length > 0 && (
              <div style={{ marginTop: "12px", fontSize: "0.76rem", color: "var(--accent3)" }}>
                ✓ {user.allergies.length} condition(s) registered — AI insights will be personalized.
              </div>
            )}
          </div>
        </div>

        {/* Saved Locations */}
        <div className="glass" style={{ overflow: "hidden" }}>
          <div style={{ padding: "14px 18px", borderBottom: "1px solid var(--border)", display: "flex", alignItems: "center", gap: "10px" }}>
            <div style={{ width: "4px", height: "16px", borderRadius: "2px", background: "linear-gradient(180deg,var(--accent),var(--accent2))" }} />
            <span style={{ fontSize: "0.85rem", fontWeight: 600 }}>📍 Saved Locations</span>
          </div>
          <div style={{ padding: "18px", display: "flex", flexDirection: "column", gap: "12px" }}>
            {user.savedLocations.length === 0 && (
              <p style={{ fontSize: "0.78rem", color: "var(--muted)" }}>No saved locations yet.</p>
            )}
            {user.savedLocations.map(loc => (
              <div key={loc.id} style={{
                display: "flex", alignItems: "center", gap: "12px",
                background: "rgba(255,255,255,0.03)", borderRadius: "10px", padding: "12px 14px",
              }}>
                <MapPin size={14} color="var(--accent)" />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: "0.85rem", fontWeight: 600 }}>{loc.name}</div>
                  <div style={{ fontSize: "0.72rem", color: "var(--muted)" }}>{loc.lat.toFixed(4)}, {loc.lng.toFixed(4)}</div>
                </div>
                <button
                  onClick={() => removeLocation(loc.id)}
                  style={{ background: "none", border: "none", color: "var(--muted)", cursor: "pointer", padding: "4px" }}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
            <div style={{ display: "flex", gap: "10px" }}>
              <input
                value={newLoc}
                onChange={e => setNewLoc(e.target.value)}
                placeholder="Location name (e.g. Home, Office)"
                style={{ ...inputStyle, flex: 1 }}
                onKeyDown={e => e.key === "Enter" && addLocation()}
              />
              <button onClick={addLocation} style={{
                padding: "10px 14px", background: "rgba(56,189,248,0.12)",
                border: "1px solid rgba(56,189,248,0.2)", borderRadius: "10px",
                color: "var(--accent)", cursor: "pointer",
              }}>
                <Plus size={16} />
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ── Auth form ─────────────────────────────────────────────────────────────
  return (
    <div style={{ maxWidth: "440px", margin: "40px auto" }}>
      <div className="glass glow-border-blue" style={{ padding: "32px" }}>

        {/* Icon + title */}
        <div style={{ textAlign: "center", marginBottom: "24px" }}>
          <div style={{
            width: "56px", height: "56px", borderRadius: "14px",
            background: "linear-gradient(135deg, var(--accent), var(--accent2))",
            display: "grid", placeItems: "center", margin: "0 auto 12px",
            boxShadow: "0 0 24px var(--glow-blue)",
          }}>
            <User size={24} color="#fff" />
          </div>
          <h1 style={{ fontSize: "1.2rem", fontWeight: 800 }}>
            <span className="grad-text">AirSense Account</span>
          </h1>
          <p style={{ fontSize: "0.78rem", color: "var(--muted)", marginTop: "4px" }}>
            Sign in to save allergies, locations &amp; get AI alerts
          </p>
        </div>

        {/* Tabs */}
        <div style={{ display: "flex", marginBottom: "20px", background: "rgba(255,255,255,0.04)", borderRadius: "10px", padding: "3px" }}>
          {(["login", "register"] as const).map(t => (
            <button
              key={t}
              onClick={() => { setTab(t); setError(null); setSuccess(null); }}
              style={{
                flex: 1, padding: "7px", borderRadius: "8px", border: "none",
                background: tab === t ? "rgba(56,189,248,0.15)" : "transparent",
                color: tab === t ? "var(--accent)" : "var(--muted)",
                fontWeight: tab === t ? 600 : 400, fontSize: "0.82rem", cursor: "pointer",
                transition: "all 0.15s",
              }}
            >
              {t === "login" ? "Sign In" : "Register"}
            </button>
          ))}
        </div>

        {/* Form fields */}
        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          {tab === "register" && (
            <input
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="Full name"
              style={inputStyle}
              onFocus={e => (e.target.style.borderColor = "var(--accent)")}
              onBlur={e  => (e.target.style.borderColor = "var(--border)")}
              onKeyDown={e => e.key === "Enter" && passwordRef.current?.focus()}
            />
          )}
          <input
            type="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            placeholder="Email"
            style={inputStyle}
            onFocus={e => (e.target.style.borderColor = "var(--accent)")}
            onBlur={e  => (e.target.style.borderColor = "var(--border)")}
            onKeyDown={e => e.key === "Enter" && passwordRef.current?.focus()}
          />
          <input
            ref={passwordRef}
            type="password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            placeholder="Password"
            style={inputStyle}
            onFocus={e => (e.target.style.borderColor = "var(--accent)")}
            onBlur={e  => (e.target.style.borderColor = "var(--border)")}
            onKeyDown={e => {
              if (e.key === "Enter") tab === "login" ? handleLogin() : handleRegister();
            }}
          />

          {/* Error banner */}
          {error && (
            <div style={{
              fontSize: "0.78rem", borderRadius: "10px", padding: "10px 14px",
              background: error.isConfig ? "rgba(245,158,11,0.08)" : "rgba(239,68,68,0.08)",
              border: `1px solid ${error.isConfig ? "rgba(245,158,11,0.25)" : "rgba(239,68,68,0.2)"}`,
              color: error.isConfig ? "#f59e0b" : "#ef4444",
              display: "flex", gap: "8px", alignItems: "flex-start", lineHeight: 1.55,
            }}>
              <AlertCircle size={15} style={{ flexShrink: 0, marginTop: "1px" }} />
              <span>
                {error.msg}
                {error.isConfig && (
                  <>
                    {" "}
                    <a
                      href="https://console.firebase.google.com/project/airsense-ac71e/authentication/providers"
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ color: "#f59e0b", display: "inline-flex", alignItems: "center", gap: "3px" }}
                    >
                      Open Firebase Console <ExternalLink size={11} />
                    </a>
                  </>
                )}
              </span>
            </div>
          )}

          {/* Success banner */}
          {success && (
            <div style={{
              fontSize: "0.78rem", color: "#10b981",
              background: "rgba(16,185,129,0.08)", borderRadius: "10px",
              border: "1px solid rgba(16,185,129,0.2)", padding: "10px 14px",
            }}>
              ✓ {success}
            </div>
          )}

          <button
            onClick={tab === "login" ? handleLogin : handleRegister}
            disabled={loading}
            style={btnPrimary}
          >
            {loading ? "Please wait…" : tab === "login" ? "Sign In" : "Create Account"}
          </button>
        </div>
      </div>
    </div>
  );
}
