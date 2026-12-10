"use client";

import { useMemo, useState, type CSSProperties } from "react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import Sidebar from "@/components/Sidebar";
import marketRows from "@/data/market-data.json";

type MarketRow = {
  date: string;
  ihsg: number | null;
  usdidr: number | null;
  sp500: number | null;
  vix: number | null;
};

type MetricKey = "ihsg" | "usdidr" | "sp500" | "vix";

const rows = marketRows as MarketRow[];

const metrics: {
  key: MetricKey;
  label: string;
  shortLabel: string;
  color: string;
  decimals: number;
  description: string;
}[] = [
  {
    key: "ihsg",
    label: "IHSG",
    shortLabel: "IHSG",
    color: "#2456A6",
    decimals: 2,
    description: "Indeks Harga Saham Gabungan",
  },
  {
    key: "usdidr",
    label: "USD/IDR",
    shortLabel: "USD/IDR",
    color: "#159B85",
    decimals: 0,
    description: "Nilai tukar Rupiah terhadap Dolar AS",
  },
  {
    key: "sp500",
    label: "S&P 500",
    shortLabel: "S&P 500",
    color: "#D18A32",
    decimals: 2,
    description: "Indeks pasar saham Amerika Serikat",
  },
  {
    key: "vix",
    label: "VIX",
    shortLabel: "VIX",
    color: "#C65365",
    decimals: 2,
    description: "Indeks volatilitas pasar",
  },
];

const formatNumber = (value: number, decimals = 2) =>
  new Intl.NumberFormat("id-ID", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);

const formatDate = (value: string) =>
  new Date(`${value}T00:00:00`).toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

function getValidValues(key: MetricKey) {
  return rows
    .filter((row) => row[key] !== null && Number.isFinite(row[key]))
    .map((row) => row[key] as number);
}

function getStats(key: MetricKey) {
  const values = getValidValues(key);
  const sorted = [...values].sort((a, b) => a - b);
  const mean = values.reduce((sum, value) => sum + value, 0) / values.length;
  const median =
    sorted.length % 2 === 0
      ? (sorted[sorted.length / 2 - 1] + sorted[sorted.length / 2]) / 2
      : sorted[Math.floor(sorted.length / 2)];
  const variance =
    values.reduce((sum, value) => sum + (value - mean) ** 2, 0) /
    (values.length - 1);

  return {
    count: values.length,
    mean,
    median,
    std: Math.sqrt(variance),
    min: sorted[0],
    max: sorted[sorted.length - 1],
  };
}

function getLatest(key: MetricKey) {
  const valid = rows.filter((row) => row[key] !== null);
  const latest = valid[valid.length - 1];
  const previous = valid[valid.length - 2];
  const value = latest[key] as number;
  const change = value - (previous[key] as number);
  const changePct = (change / (previous[key] as number)) * 100;

  return { date: latest.date, value, changePct };
}

function correlation(keyA: MetricKey, keyB: MetricKey) {
  const pairs = rows
    .filter((row) => row[keyA] !== null && row[keyB] !== null)
    .map((row) => [row[keyA] as number, row[keyB] as number]);

  const meanA = pairs.reduce((sum, pair) => sum + pair[0], 0) / pairs.length;
  const meanB = pairs.reduce((sum, pair) => sum + pair[1], 0) / pairs.length;
  let numerator = 0;
  let denominatorA = 0;
  let denominatorB = 0;

  pairs.forEach(([a, b]) => {
    numerator += (a - meanA) * (b - meanB);
    denominatorA += (a - meanA) ** 2;
    denominatorB += (b - meanB) ** 2;
  });

  return numerator / Math.sqrt(denominatorA * denominatorB);
}

export default function MarketOverview() {
  const [selectedMetric, setSelectedMetric] = useState<MetricKey>("ihsg");

  const selected = metrics.find((item) => item.key === selectedMetric)!;
  const firstDate = rows[0].date;
  const lastDate = rows[rows.length - 1].date;

  const chartRows = useMemo(
    () =>
      rows.map((row) => ({
        ...row,
        displayDate: formatDate(row.date),
      })),
    []
  );

  const insights = [
    {
      title: "IHSG dan S&P 500",
      value: correlation("ihsg", "sp500"),
      text: "Pergerakan IHSG memiliki korelasi positif sedang dengan S&P 500 pada data penelitian.",
    },
    {
      title: "IHSG dan VIX",
      value: correlation("ihsg", "vix"),
      text: "Korelasi negatif menunjukkan bahwa kenaikan VIX cenderung berkaitan dengan pelemahan IHSG dalam data historis.",
    },
    {
      title: "IHSG dan USD/IDR",
      value: correlation("ihsg", "usdidr"),
      text: "Hubungan IHSG dengan USD/IDR pada data ini tergolong positif lemah hingga sedang.",
    },
  ];

  return (
    <div className="app-shell market-overview-page">
      <Sidebar />

      <main className="main-content">
        <header className="topbar">
          <div>
            <div className="eyebrow">RESEARCH & MARKET ANALYTICS</div>
            <h1>Market Overview</h1>
            <p>Pantau tren IHSG dan pergerakan faktor pasar keuangan global.</p>
          </div>
        </header>

        <section className="welcome-row">
          <div>
            <div className="section-kicker">MARKET DATA</div>
            <h2>Gambaran Pasar</h2>
            <p>
              Ringkasan historis IHSG, USD/IDR, S&P 500, dan VIX selama periode
              penelitian.
            </p>
          </div>
        </section>

        <section className="metric-grid">
          {metrics.map((metric) => {
            const latest = getLatest(metric.key);
            return (
              <article className="metric-card" key={metric.key}>
                <div className="metric-label">
                  {metric.label}
                  <span
                    style={{
                      width: 9,
                      height: 9,
                      borderRadius: "50%",
                      background: metric.color,
                      display: "inline-block",
                    }}
                  />
                </div>
                <div className="metric-value">
                  {formatNumber(latest.value, metric.decimals)}
                </div>
                <div className="metric-foot">
                  Perubahan terakhir: {latest.changePct >= 0 ? "+" : ""}
                  {formatNumber(latest.changePct, 2)}% · {formatDate(latest.date)}
                </div>
              </article>
            );
          })}
        </section>

        <section className="panel" style={{ marginTop: 16 }}>
          <div className="panel-heading" style={{ alignItems: "center" }}>
            <div>
              <div className="section-kicker">MARKET ANALYSIS</div>
              <h3>Tren Pergerakan Pasar</h3>
              <p>
                Pilih indikator untuk melihat pergerakan historisnya. Nilai
                ditampilkan menggunakan skala asli masing-masing indikator.
              </p>
            </div>
            <select
              value={selectedMetric}
              onChange={(event) =>
                setSelectedMetric(event.target.value as MetricKey)
              }
              style={{
                border: "1px solid #e3e9f1",
                borderRadius: 8,
                padding: "10px 12px",
                color: "#1d2b42",
                background: "#fff",
                fontSize: 12,
                fontWeight: 600,
              }}
            >
              {metrics.map((metric) => (
                <option value={metric.key} key={metric.key}>
                  {metric.label}
                </option>
              ))}
            </select>
          </div>

          <div style={{ marginTop: 18 }}>
            <div style={{ display: "flex", gap: 8, alignItems: "baseline" }}>
              <strong style={{ fontSize: 22, color: "#1d2b42" }}>
                {selected.label}
              </strong>
              <span style={{ color: "#8792a5", fontSize: 11 }}>
                {selected.description}
              </span>
            </div>
            <div style={{ width: "100%", height: 340, marginTop: 12 }}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={chartRows}
                  margin={{ top: 12, right: 18, left: 8, bottom: 8 }}
                >
                  <CartesianGrid
                    stroke="#edf1f6"
                    strokeDasharray="4 4"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="date"
                    tickFormatter={(value) => {
                      const date = new Date(`${value}T00:00:00`);
                      return date.toLocaleDateString("id-ID", {
                        month: "short",
                        year: "2-digit",
                      });
                    }}
                    minTickGap={35}
                    tickLine={false}
                    axisLine={false}
                    tick={{ fill: "#8792a5", fontSize: 10 }}
                  />
                  <YAxis
                    domain={["auto", "auto"]}
                    tickFormatter={(value) =>
                      new Intl.NumberFormat("id-ID", {
                        notation: "compact",
                        maximumFractionDigits: 1,
                      }).format(value)
                    }
                    tickLine={false}
                    axisLine={false}
                    width={65}
                    tick={{ fill: "#8792a5", fontSize: 10 }}
                  />
                  <Tooltip
                    labelFormatter={(value) => formatDate(String(value))}
                    formatter={(value) => [
                      formatNumber(Number(value), selected.decimals),
                      selected.label,
                    ]}
                    contentStyle={{
                      border: "1px solid #e8edf3",
                      borderRadius: 9,
                      fontSize: 11,
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey={selectedMetric}
                    name={selected.label}
                    stroke={selected.color}
                    strokeWidth={2}
                    dot={false}
                    connectNulls
                    isAnimationActive={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
            <p className="chart-note">
              Periode data: {formatDate(firstDate)} – {formatDate(lastDate)}.
              Nilai kosong tidak diimputasi; garis menghubungkan observasi
              tersedia.
            </p>
          </div>
        </section>

        <section className="panel" style={{ marginTop: 16 }}>
          <div className="panel-heading">
            <div>
              <div className="section-kicker">DESCRIPTIVE STATISTICS</div>
              <h3>Statistik Deskriptif</h3>
              <p>
                Ringkasan distribusi setiap variabel berdasarkan observasi yang
                tersedia.
              </p>
            </div>
          </div>

          <div style={{ overflowX: "auto", marginTop: 14 }}>
            <table
              style={{
                width: "100%",
                borderCollapse: "collapse",
                fontSize: 11,
                minWidth: 650,
              }}
            >
              <thead>
                <tr style={{ color: "#7d899b", textAlign: "right" }}>
                  {[
                    "Indikator",
                    "Observasi",
                    "Rata-rata",
                    "Median",
                    "Std. Deviasi",
                    "Minimum",
                    "Maksimum",
                  ].map((heading) => (
                    <th
                      key={heading}
                      style={{
                        padding: "12px 9px",
                        borderBottom: "1px solid #e8edf3",
                        textAlign: heading === "Indikator" ? "left" : "right",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {metrics.map((metric) => {
                  const stats = getStats(metric.key);
                  return (
                    <tr key={metric.key}>
                      <td
                        style={{
                          padding: "13px 9px",
                          fontWeight: 700,
                          borderBottom: "1px solid #f0f2f6",
                        }}
                      >
                        {metric.label}
                      </td>
                      <td style={cellStyle}>{formatNumber(stats.count, 0)}</td>
                      <td style={cellStyle}>
                        {formatNumber(stats.mean, metric.decimals)}
                      </td>
                      <td style={cellStyle}>
                        {formatNumber(stats.median, metric.decimals)}
                      </td>
                      <td style={cellStyle}>
                        {formatNumber(stats.std, metric.decimals)}
                      </td>
                      <td style={cellStyle}>
                        {formatNumber(stats.min, metric.decimals)}
                      </td>
                      <td style={cellStyle}>
                        {formatNumber(stats.max, metric.decimals)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        <section className="panel" style={{ marginTop: 16 }}>
          <div className="panel-heading">
            <div>
              <div className="section-kicker">CORRELATION ANALYSIS</div>
              <h3>Hubungan Antarvariabel</h3>
              <p>
                Korelasi Pearson dihitung dari pasangan observasi yang tersedia
                untuk setiap kombinasi variabel.
              </p>
            </div>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
              gap: 8,
              marginTop: 16,
            }}
          >
            {metrics.map((rowMetric) =>
              metrics.map((colMetric) => {
                const value = correlation(rowMetric.key, colMetric.key);
                const intensity = Math.abs(value);
                const background =
                  value >= 0
                    ? `rgba(47, 111, 190, ${0.08 + intensity * 0.28})`
                    : `rgba(201, 77, 89, ${0.08 + intensity * 0.28})`;

                return (
                  <div
                    key={`${rowMetric.key}-${colMetric.key}`}
                    style={{
                      background,
                      borderRadius: 8,
                      padding: "13px 6px",
                      textAlign: "center",
                    }}
                  >
                    <div
                      style={{
                        fontSize: 9,
                        color: "#53647c",
                        marginBottom: 5,
                        fontWeight: 600,
                      }}
                    >
                      {rowMetric.shortLabel} × {colMetric.shortLabel}
                    </div>
                    <strong style={{ fontSize: 16, color: "#1d2b42" }}>
                      {value.toFixed(3)}
                    </strong>
                  </div>
                );
              })
            )}
          </div>
          <p className="chart-note" style={{ marginTop: 10 }}>
            Biru menunjukkan korelasi positif dan merah menunjukkan korelasi
            negatif. Nilai mendekati 1 atau −1 menunjukkan hubungan linear
            yang lebih kuat.
          </p>
        </section>

        <section className="panel" style={{ marginTop: 16 }}>
          <div className="section-kicker">KEY MARKET INSIGHTS</div>
          <h3>Temuan dari Data Historis</h3>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
              gap: 12,
              marginTop: 14,
            }}
          >
            {insights.map((insight) => (
              <article
                key={insight.title}
                style={{
                  background: "#f6f8fb",
                  border: "1px solid #e8edf3",
                  borderRadius: 9,
                  padding: 14,
                }}
              >
                <div className="section-kicker">{insight.title}</div>
                <strong
                  style={{
                    display: "block",
                    fontSize: 21,
                    margin: "8px 0",
                    color: insight.value >= 0 ? "#2456A6" : "#C65365",
                  }}
                >
                  {insight.value.toFixed(3)}
                </strong>
                <p
                  style={{
                    fontSize: 11,
                    lineHeight: 1.6,
                    color: "#657287",
                    margin: 0,
                  }}
                >
                  {insight.text}
                </p>
              </article>
            ))}
          </div>
        </section>

        <section className="bottom-note" style={{ marginTop: 16 }}>
          <div>
            <strong>Catatan data</strong>
            <p>
              Dataset berisi {rows.length.toLocaleString("id-ID")} baris pada
              periode {formatDate(firstDate)}–{formatDate(lastDate)}. Jumlah
              observasi valid berbeda antarvariabel karena terdapat nilai
              kosong. Statistik dan korelasi dihitung tanpa imputasi nilai
              kosong.
            </p>
          </div>
          <span className="note-status">
            <span /> DATA PENELITIAN
          </span>
        </section>

        <footer>
          IHSG INSIGHT <span>·</span> Market Overview
        </footer>
      </main>
    </div>
  );
}

const cellStyle: CSSProperties = {
  padding: "13px 9px",
  textAlign: "right",
  borderBottom: "1px solid #f0f2f6",
  whiteSpace: "nowrap",
  color: "#536177",
};
