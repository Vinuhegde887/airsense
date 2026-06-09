import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Sidebar from "@/components/Sidebar";
import Header from "@/components/Header";
import DataProvider from "@/components/DataProvider";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: "AirSense — Real-Time Air Quality Dashboard",
  description: "ESP32-powered air quality monitoring with Firebase, AI insights, heatmaps, and health alerts.",
  keywords: ["air quality", "AQI", "ESP32", "Firebase", "PM2.5", "health monitoring"],
  openGraph: {
    title: "AirSense Dashboard",
    description: "Real-time air quality and health monitoring platform",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <body style={{ display: "flex", minHeight: "100vh", background: "var(--bg)" }}>
        <DataProvider>
          {/* Fixed Sidebar */}
          <Sidebar />

          {/* Main content — offset for sidebar */}
          <div
            id="main-content"
            style={{
              flex: 1,
              display: "flex",
              flexDirection: "column",
              minWidth: 0,
              marginLeft: "220px", // matches sidebar expanded width
              transition: "margin-left 0.25s ease",
            }}
          >
            <Header />
            <main style={{ flex: 1, padding: "24px 20px", maxWidth: "1400px", width: "100%" }}>
              {children}
            </main>

            <footer style={{
              textAlign: "center",
              padding: "16px",
              fontSize: "0.72rem",
              color: "var(--muted)",
              borderTop: "1px solid var(--border)",
            }}>
              AirSense · ESP32 + Firebase + Gemini AI ·{" "}
              <a
                href="https://console.firebase.google.com"
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: "var(--accent)", textDecoration: "none" }}
              >
                Firebase Console
              </a>
            </footer>
          </div>
        </DataProvider>
      </body>
    </html>
  );
}
