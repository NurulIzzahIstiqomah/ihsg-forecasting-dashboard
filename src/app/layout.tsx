import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = { title: "IHSG Insight | Forecasting Dashboard", description: "Dashboard visualisasi hasil penelitian peramalan IHSG menggunakan ARIMA dan ARIMAX." };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="id"><body>{children}</body></html>; }
