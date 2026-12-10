"use client";

import { useMemo } from "react";
import {
  Award,
  Download,
  TrendingDown,
  ChartNoAxesCombined,
  CalendarDays,
  Database,
  Info,
} from "lucide-react";
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import Sidebar from "@/components/Sidebar";
import { forecastPreview, modelInfo } from "@/lib/data";
import styles from "./ForecastPerformance.module.css";

const formatNumber = (value: number) =>
  new Intl.NumberFormat("id-ID", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);

const metricRows = [
  {
    label: "MAPE",
    fullName: "Mean Absolute Percentage Error",
    arima: modelInfo.ARIMA.mape,
    arimax: modelInfo.ARIMAX.mape,
    improvement: "0,94%",
  },
  {
    label: "RMSE",
    fullName: "Root Mean Squared Error",
    arima: modelInfo.ARIMA.rmse,
    arimax: modelInfo.ARIMAX.rmse,
    improvement: "0,75%",
  },
  {
    label: "MSE",
    fullName: "Mean Squared Error",
    arima: modelInfo.ARIMA.mse,
    arimax: modelInfo.ARIMAX.mse,
    improvement: "1,50%",
  },
];

function formatDate(value: string) {
  if (!value) return "";
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

export default function ForecastPerformance() {
  const chartData = useMemo(() => forecastPreview, []);

  const exportCSV = () => {
    const header = ["Tanggal", "IHSG Aktual", "Prediksi ARIMA", "Prediksi ARIMAX"];
    const rows = chartData.map((row) =>
      [row.date, row.actual, row.arima, row.arimax]
        .map((value) => {
          if (value === null || value === undefined) return "";
          const text = String(value);
          return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
        })
        .join(",")
    );

    const blob = new Blob(["\uFEFF" + [header.join(","), ...rows].join("\n")], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "perbandingan-forecast-IHSG.csv";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="app-shell">
      <Sidebar />

      <main className={`main-content ${styles.page}`}>
        <header className={styles.pageHeader}>
          <div>
            <div className={styles.eyebrow}>RESEARCH & MARKET ANALYTICS</div>
            <h1>Forecast &amp; Performance</h1>
            <p>
              Evaluasi dan bandingkan akurasi peramalan IHSG menggunakan model
              ARIMA dan ARIMAX.
            </p>
          </div>
          <button className={styles.exportButton} onClick={exportCSV}>
            <Download size={17} />
            Export Data
          </button>
        </header>

        <section className={styles.overviewBanner}>
          <div className={styles.overviewCopy}>
            <span className={styles.sectionLabel}>MODEL EVALUATION</span>
            <h2>Perbandingan Performa Model</h2>
            <p>
              Nilai error yang lebih rendah menunjukkan hasil peramalan yang
              lebih akurat pada data pengujian.
            </p>
          </div>
          <div className={styles.periodBox}>
            <div className={styles.periodIcon}>
              <CalendarDays size={19} />
            </div>
            <div>
              <span>PERIODE PENGUJIAN</span>
              <strong>24 Juni 2025 – 30 Oktober 2026</strong>
              <small>329 observasi data uji</small>
            </div>
          </div>
        </section>

        <section className={styles.metricGrid} aria-label="Metrik evaluasi model">
          {metricRows.map((item, index) => (
            <article className={styles.metricCard} key={item.label}>
              <div className={styles.metricCardHeader}>
                <div>
                  <span className={styles.metricName}>{item.label}</span>
                  <span className={styles.metricSubtitle}>{item.fullName}</span>
                </div>
                <span className={styles.winnerBadge}>
                  <Award size={15} />
                  ARIMAX
                </span>
              </div>

              <div className={styles.metricComparison}>
                <div className={styles.modelValue}>
                  <span>ARIMA</span>
                  <strong>{item.arima}</strong>
                </div>
                <div className={`${styles.modelValue} ${styles.bestModelValue}`}>
                  <span>ARIMAX</span>
                  <strong>{item.arimax}</strong>
                </div>
              </div>

              <div className={styles.metricCardFooter}>
                <span>Penurunan error</span>
                <strong>
                  <TrendingDown size={15} />
                  {item.improvement}
                </strong>
              </div>
              <div className={`${styles.metricAccent} ${styles[`accent${index}`]}`} />
            </article>
          ))}
        </section>

        <section className={styles.chartPanel}>
          <div className={styles.panelHeader}>
            <div>
              <span className={styles.sectionLabel}>FORECAST COMPARISON</span>
              <h3>IHSG Aktual vs Hasil Peramalan</h3>
              <p>
                Pergerakan nilai aktual dan prediksi kedua model sepanjang
                periode pengujian.
              </p>
            </div>
            <div className={styles.chartTag}>
              <ChartNoAxesCombined size={17} />
              <span>329 observasi</span>
            </div>
          </div>

          <div className={styles.chartLegend}>
            <span><i className={styles.actualDot} /> IHSG Aktual</span>
            <span><i className={styles.arimaDot} /> Prediksi ARIMA</span>
            <span><i className={styles.arimaxDot} /> Prediksi ARIMAX</span>
          </div>

          <div className={styles.chartArea}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={chartData}
                margin={{ top: 12, right: 18, left: 8, bottom: 8 }}
              >
                <CartesianGrid
                  stroke="#e9eef5"
                  strokeDasharray="4 5"
                  vertical={false}
                />
                <XAxis
                  dataKey="date"
                  tickFormatter={(value) => formatDate(String(value))}
                  tickLine={false}
                  axisLine={false}
                  minTickGap={48}
                  tick={{ fill: "#718096", fontSize: 12 }}
                />
                <YAxis
                  domain={["auto", "auto"]}
                  tickFormatter={formatNumber}
                  tickLine={false}
                  axisLine={false}
                  width={76}
                  tick={{ fill: "#718096", fontSize: 12 }}
                />
                <Tooltip
                  labelFormatter={(value) => formatDate(String(value))}
                  formatter={(value, name) => [
                    formatNumber(Number(value)),
                    String(name),
                  ]}
                  contentStyle={{
                    borderRadius: 12,
                    border: "1px solid #e1e8f0",
                    boxShadow: "0 8px 24px rgba(28, 48, 75, .10)",
                    fontSize: 13,
                    padding: "10px 13px",
                  }}
                />
                <Legend
                  verticalAlign="top"
                  align="right"
                  height={34}
                  iconType="circle"
                  wrapperStyle={{ display: "none" }}
                />
                <Line
                  name="IHSG Aktual"
                  dataKey="actual"
                  stroke="#183b66"
                  strokeWidth={2.6}
                  dot={false}
                  activeDot={{ r: 4, strokeWidth: 0 }}
                  isAnimationActive={false}
                  connectNulls
                />
                <Line
                  name="Prediksi ARIMA"
                  dataKey="arima"
                  stroke="#4383cf"
                  strokeWidth={2.1}
                  strokeDasharray="6 4"
                  dot={false}
                  activeDot={{ r: 4, strokeWidth: 0 }}
                  isAnimationActive={false}
                  connectNulls
                />
                <Line
                  name="Prediksi ARIMAX"
                  dataKey="arimax"
                  stroke="#d36b75"
                  strokeWidth={2.1}
                  strokeDasharray="6 4"
                  dot={false}
                  activeDot={{ r: 4, strokeWidth: 0 }}
                  isAnimationActive={false}
                  connectNulls
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className={styles.chartFootnote}>
            <Info size={15} />
            <span>
              Grafik menggunakan skema peramalan one-step-ahead pada data uji.
              Arah garis dan kedekatan terhadap nilai aktual dapat diamati
              melalui grafik.
            </span>
          </div>
        </section>

        <section className={styles.lowerGrid}>
          <div className={styles.tablePanel}>
            <div className={styles.panelHeader}>
              <div>
                <span className={styles.sectionLabel}>MODEL SCORECARD</span>
                <h3>Ringkasan Evaluasi</h3>
                <p>Perbandingan nilai error pada setiap metrik.</p>
              </div>
            </div>
            <div className={styles.tableWrap}>
              <table className={styles.scoreTable}>
                <thead>
                  <tr>
                    <th>Metrik</th>
                    <th>ARIMA</th>
                    <th>ARIMAX</th>
                    <th>Penurunan</th>
                  </tr>
                </thead>
                <tbody>
                  {metricRows.map((item) => (
                    <tr key={item.label}>
                      <td>
                        <strong>{item.label}</strong>
                        <small>{item.fullName}</small>
                      </td>
                      <td>{item.arima}</td>
                      <td className={styles.tableBest}>{item.arimax}</td>
                      <td>
                        <span className={styles.reductionPill}>
                          <TrendingDown size={13} />
                          {item.improvement}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className={styles.tableNote}>
              Persentase penurunan dihitung relatif terhadap nilai error ARIMA.
            </p>
          </div>

          <aside className={styles.insightPanel}>
            <div className={styles.insightIcon}>
              <Award size={21} />
            </div>
            <span className={styles.sectionLabel}>KEY FINDINGS</span>
            <h3>ARIMAX unggul pada ketiga metrik</h3>
            <p>
              ARIMAX menghasilkan MAPE, RMSE, dan MSE yang lebih rendah
              dibandingkan ARIMA. Penurunan MSE sebesar 1,50% menunjukkan
              peningkatan akurasi yang relatif kecil, bukan perbedaan performa
              yang besar.
            </p>
            <div className={styles.insightStat}>
              <span>Penurunan MSE</span>
              <strong>1,50%</strong>
              <small>ARIMAX dibandingkan ARIMA</small>
            </div>
          </aside>
        </section>

        <section className={styles.notePanel}>
          <div className={styles.noteIcon}>
            <Database size={19} />
          </div>
          <div>
            <strong>Catatan evaluasi</strong>
            <p>
              Evaluasi dilakukan pada 329 observasi data uji menggunakan
              peramalan one-step-ahead. Hasil ini menggambarkan kinerja model
              pada periode pengujian hingga 30 Oktober 2026, bukan ramalan
              untuk periode setelah tanggal tersebut.
            </p>
          </div>
        </section>

        <footer className={styles.footer}>
          <span>IHSG INSIGHT</span>
          <i>·</i>
          Dashboard visualisasi penelitian
        </footer>
      </main>
    </div>
  );
}
