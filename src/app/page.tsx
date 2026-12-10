
"use client";

import { useState } from "react";
import {
  ArrowDownRight,
  CalendarDays,
  Globe2,
  TrendingUp,
} from "lucide-react";

import Sidebar from "@/components/Sidebar";
import ModelSelector from "@/components/ModelSelector";
import ForecastChart from "@/components/ForecastChart";
import { modelInfo, type ModelKey } from "@/lib/data";

export default function Home() {
  const [model, setModel] = useState<ModelKey>("ARIMAX");
  const [startDate, setStartDate] = useState("2025-06-24");
  const [endDate, setEndDate] = useState("2026-10-30");

  const info = modelInfo[model];

  return (
    <div className="app-shell">
      <Sidebar />

      <main className="main-content">

        {/* HEADER */}
        <header className="hero-header">
          <div className="hero-topline">
            <span className="hero-brand-dot"></span>
            IHSG INSIGHT
            <span className="hero-divider">/</span>
            MARKET ANALYTICS
          </div>

          <div className="hero-content">
            <div className="hero-text">
              <h1>
                Analisis Peramalan IHSG
                <span>ARIMA vs ARIMAX</span>
              </h1>

              <p>
                Analisis perbandingan metode ARIMA dan ARIMAX untuk
                mengevaluasi kemampuan peramalan Indeks Harga Saham
                Gabungan (IHSG), dengan mempertimbangkan informasi
                pasar keuangan global melalui S&P 500, USD/IDR, dan VIX.
              </p>

              <div className="hero-tags">
                <span>IHSG</span>
                <span>S&P 500</span>
                <span>USD/IDR</span>
                <span>VIX</span>
              </div>
            </div>

            <div className="hero-filters">
  <div className="hero-filter-item">
    <span>PERIODE PENGUJIAN</span>
<div className="hero-filter-control">
  <input
    type="date"
    value={startDate}
    min="2025-06-24"
    max={endDate}
    onChange={(e) => setStartDate(e.target.value)}
  />

  <span>–</span>

  <input
    type="date"
    value={endDate}
    min={startDate}
    max="2026-10-30"
    onChange={(e) => setEndDate(e.target.value)}
  />
</div>
  </div>

  <div className="hero-filter-item">
    <ModelSelector
      value={model}
      onChange={setModel}
    />
  </div>
</div>
          </div>
        </header>

        {/* KARTU METRIK */}
        <section className="metric-grid">
          <article className="metric-card">
            <div className="metric-label">
              MODEL DIPILIH
              <span className="metric-icon navy">
                <TrendingUp size={17} />
              </span>
            </div>

            <div className="metric-value model-value">
              {info.name}
            </div>

            <div className="metric-foot">
              {model === "ARIMAX"
                ? "Dengan variabel eksogen"
                : "Model historis pembanding"}
            </div>
          </article>

          <article className="metric-card">
            <div className="metric-label">
              MAPE
              <span className="metric-icon blue">%</span>
            </div>

            <div className="metric-value">{info.mape}</div>

            <div className="metric-foot">
              Mean Absolute Percentage Error
            </div>
          </article>

          <article className="metric-card">
            <div className="metric-label">
              RMSE
              <span className="metric-icon red">
                <ActivityIcon />
              </span>
            </div>

            <div className="metric-value">{info.rmse}</div>

            <div className="metric-foot">
              Root Mean Squared Error
            </div>
          </article>

          <article className="metric-card">
            <div className="metric-label">
              MSE
              <span className="metric-icon gold">Σ</span>
            </div>

            <div className="metric-value">{info.mse}</div>

            <div className="metric-foot">
              Mean Squared Error
            </div>
          </article>
        </section>

        {/* GRAFIK DAN INSIGHT */}
        <section className="content-grid">
          <article className="panel forecast-panel">
            <div className="panel-heading">
              <div>
                <div className="section-kicker">
                  HASIL PERAMALAN
                </div>

                <h3>IHSG Aktual vs Prediksi</h3>

                <p>{info.description}</p>
              </div>

              <span className="chart-tag">{info.name}</span>
            </div>

            <ForecastChart
              model={model}
              startDate={startDate}
              endDate={endDate}
            />
          </article>

          <article className="panel insight-panel">
            <div className="section-kicker">
              INSIGHT PENELITIAN
            </div>

            <h3>Temuan Utama</h3>

            <div className="insight-icon">
              <Globe2 size={22} />
            </div>

            <p>{info.insight}</p>

            <div className="insight-divider" />

            <div className="mini-insight">
              <span>Variabel eksternal</span>
              <strong>S&P 500 · USD/IDR · VIX</strong>
            </div>

            <div className="mini-insight">
              <span>Jenis evaluasi</span>
              <strong>One-step-ahead · Data uji</strong>
            </div>

            <div className="insight-callout">
              <TrendingUp size={16} />
              {model === "ARIMAX"
                ? "ARIMAX memiliki MAPE dan RMSE lebih rendah daripada ARIMA, meskipun peningkatan akurasinya relatif kecil."
                : "ARIMA menjadi model pembanding untuk mengukur manfaat penambahan variabel pasar keuangan global."}
            </div>
          </article>
        </section>

        {/* CATATAN DATA */}
        <section className="bottom-note">
          <div className="note-icon">
            <Globe2 size={18} />
          </div>

          <div>
            <strong>Tentang data penelitian</strong>

            <p>
              Evaluasi menggunakan 1.644 observasi, terdiri dari
              1.315 data latih (80%) dan 329 data uji (20%).
              Grafik mengikuti rentang tanggal yang dipilih,
              sedangkan metrik menunjukkan hasil evaluasi keseluruhan
              periode pengujian. Prediksi merupakan hasil
              one-step-ahead, bukan prediksi IHSG hari berikutnya.
            </p>
          </div>

          <span className="note-status">
            <span /> DATA PENELITIAN
          </span>
        </section>

        <footer>
          IHSG INSIGHT <span>·</span> Dashboard visualisasi penelitian
        </footer>
      </main>
    </div>
  );
}

function ActivityIcon() {
  return <ArrowDownRight size={17} />;
}
