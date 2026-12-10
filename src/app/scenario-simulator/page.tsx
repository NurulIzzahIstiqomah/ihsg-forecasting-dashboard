 "use client";

import { FormEvent, useMemo, useState } from "react";
import {
  Activity,
  ArrowDownRight,
  ArrowUpRight,
  BarChart3,
  Info,
  Layers3,
  RotateCcw,
  SlidersHorizontal,
  TrendingUp,
  Coins,
  LineChart,
} from "lucide-react";
import {
  Bar,
  BarChart as RechartsBarChart,
  Cell,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import Sidebar from "@/components/Sidebar";
import styles from "./ScenarioSimulator.module.css";

type FactorKey = "sp500" | "usdidr" | "vix";
type Factor = {
  key: FactorKey;
  label: string;
  shortDescription: string;
  unit: string;
  base: number;
  beta: number;
  initialChange: number;
};

const factors: Factor[] = [
  {
    key: "sp500",
    label: "S&P 500",
    shortDescription: "Indeks pasar saham Amerika Serikat",
    unit: "poin",
    base: 7720.390137,
    beta: 0.3579,
    initialChange: 25,
  },
  {
    key: "usdidr",
    label: "USD/IDR",
    shortDescription: "Nilai tukar dolar AS terhadap rupiah",
    unit: "rupiah",
    base: 18065.400391,
    beta: -0.0076,
    initialChange: 100,
  },
  {
    key: "vix",
    label: "VIX",
    shortDescription: "Indeks volatilitas pasar saham AS",
    unit: "poin",
    base: 17.200001,
    beta: -0.6039,
    initialChange: 0,
  },
];

const BASE_IHSG = 5057.049805;
const BASE_DATE = "30 Oktober 2026";

const formatID = (value: number, digits = 2) =>
  new Intl.NumberFormat("id-ID", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(value);

const formatSigned = (value: number, digits = 2) =>
  `${value > 0 ? "+" : value < 0 ? "−" : ""}${formatID(Math.abs(value), digits)}`;

const initialInputs: Record<FactorKey, number> = {
  sp500: 25,
  usdidr: 100,
  vix: 0,
};

export default function ScenarioSimulator() {
  const [inputs, setInputs] = useState(initialInputs);
  const [submitted, setSubmitted] = useState<Record<FactorKey, number> | null>(null);

  const result = useMemo(() => {
    if (!submitted) return null;
    const contributions = factors.map((factor) => ({
      ...factor,
      change: submitted[factor.key],
      impact: factor.beta * submitted[factor.key],
    }));
    const totalImpact = contributions.reduce((sum, item) => sum + item.impact, 0);
    return {
      contributions,
      totalImpact,
      estimatedIHSG: BASE_IHSG + totalImpact,
      percentImpact: (totalImpact / BASE_IHSG) * 100,
    };
  }, [submitted]);

  const runSimulation = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitted({ ...inputs });
  };

  const reset = () => {
    setInputs(initialInputs);
    setSubmitted(null);
  };

  const updateInput = (key: FactorKey, value: string) => {
    const parsed = Number(value);
    if (value === "" || Number.isFinite(parsed)) {
      setInputs((current) => ({ ...current, [key]: value === "" ? 0 : parsed }));
    }
  };

  const chartData = result?.contributions.map((item) => ({
    name: item.label,
    impact: Number(item.impact.toFixed(4)),
  })) ?? [];

  const isDirty = submitted
    ? factors.some((factor) => inputs[factor.key] !== submitted[factor.key])
    : false;

  return (
    <div className="app-shell">
      <Sidebar />
      <main className={`main-content ${styles.page}`}>
        <header className={styles.pageHeader}>
          <div className={styles.titleIcon}><SlidersHorizontal size={24} /></div>
          <div>
            <h1>Simulasi Perubahan Kondisi Pasar</h1>
            <p>Coba perubahan kondisi pasar global dan lihat dampaknya terhadap estimasi IHSG.</p>
          </div>
        </header>

        <section className={styles.baselinePanel}>
          <div className={styles.baselineIntro}>
            <div className={styles.baselineIcon}><Layers3 size={22} /></div>
            <div>
              <h2>Nilai Acuan</h2>
              <p>Data terakhir pada dataset</p>
              <small>30 Oktober 2026</small>
            </div>
          </div>
          <div className={styles.baselineItem}>
            <div className={`${styles.smallIcon} ${styles.blue}`}><LineChart size={20} /></div>
            <div><span>IHSG</span><strong>{formatID(BASE_IHSG)}</strong></div>
          </div>
          <div className={styles.baselineItem}>
            <div className={`${styles.smallIcon} ${styles.green}`}><BarChart3 size={20} /></div>
            <div><span>S&amp;P 500</span><strong>{formatID(factors[0].base)}</strong></div>
          </div>
          <div className={styles.baselineItem}>
            <div className={`${styles.smallIcon} ${styles.gold}`}><Coins size={20} /></div>
            <div><span>USD/IDR</span><strong>Rp{formatID(factors[1].base, 0)}</strong></div>
          </div>
          <div className={styles.baselineItem}>
            <div className={`${styles.smallIcon} ${styles.purple}`}><Activity size={20} /></div>
            <div><span>VIX</span><strong>{formatID(factors[2].base)}</strong></div>
          </div>
        </section>

        <section className={styles.workspace}>
          <form className={styles.inputPanel} onSubmit={runSimulation}>
            <div className={styles.panelTitle}>
              <div className={styles.headingIcon}><SlidersHorizontal size={20} /></div>
              <div>
                <h2>Ubah Kondisi Pasar</h2>
                <p>Masukkan perubahan yang ingin Anda coba pada masing-masing indikator.</p>
              </div>
            </div>

            <div className={styles.inputList}>
              {factors.map((factor) => (
                <div className={styles.factorCard} key={factor.key}>
                  <div className={styles.factorIcon}>
                    {factor.key === "sp500" ? <TrendingUp size={23} /> :
                      factor.key === "usdidr" ? <Coins size={23} /> : <Activity size={23} />}
                  </div>
                  <div className={styles.factorInfo}>
                    <h3>{factor.label}</h3>
                    <p>{factor.shortDescription}</p>
                    <small>
                      {factor.key === "usdidr"
                        ? "Contoh: +100 berarti dolar naik Rp100 terhadap rupiah."
                        : `Contoh: +${factor.key === "sp500" ? "25" : "1"} berarti nilai ${factor.label} naik ${factor.key === "sp500" ? "25 poin" : "1 poin"}.`}
                    </small>
                  </div>
                  <div className={styles.numberControl}>
                    <button type="button" aria-label={`Kurangi ${factor.label}`} onClick={() => setInputs((v) => ({ ...v, [factor.key]: v[factor.key] - (factor.key === "vix" ? 0.5 : factor.key === "usdidr" ? 25 : 5) }))}>−</button>
                    <input
                      aria-label={`Perubahan ${factor.label}`}
                      type="number"
                      step={factor.key === "vix" ? "0.5" : factor.key === "usdidr" ? "25" : "5"}
                      value={inputs[factor.key]}
                      onChange={(e) => updateInput(factor.key, e.target.value)}
                    />
                    <button type="button" aria-label={`Tambah ${factor.label}`} onClick={() => setInputs((v) => ({ ...v, [factor.key]: v[factor.key] + (factor.key === "vix" ? 0.5 : factor.key === "usdidr" ? 25 : 5) }))}>+</button>
                  </div>
                </div>
              ))}
            </div>

            <div className={styles.inputHint}>
              <Info size={16} />
              <span>Angka positif berarti naik, angka negatif berarti turun, dan 0 berarti tidak berubah. Perubahan dihitung dari nilai acuan di atas.</span>
            </div>
            <div className={styles.formActions}>
              <button type="button" className={styles.resetButton} onClick={reset}><RotateCcw size={16} /> Reset</button>
              <button type="submit" className={styles.runButton}><BarChart3 size={18} /> Jalankan Simulasi</button>
            </div>
          </form>

          <aside className={styles.resultColumn}>
            <section className={styles.resultPanel}>
              <div className={styles.panelTitle}>
                <div className={styles.headingIcon}><BarChart3 size={20} /></div>
                <div><h2>Hasil Simulasi</h2><p>Estimasi IHSG setelah perubahan</p></div>
              </div>

              {result ? (
                <>
                  <div className={styles.resultHero}>
                    <span>Estimasi IHSG setelah perubahan</span>
                    <strong>{formatID(result.estimatedIHSG)}</strong>
                    <div className={`${styles.resultPill} ${result.totalImpact >= 0 ? styles.positivePill : styles.negativePill}`}>
                      {result.totalImpact >= 0 ? <ArrowUpRight size={17} /> : <ArrowDownRight size={17} />}
                      {formatSigned(result.totalImpact)} poin dari nilai awal
                    </div>
                  </div>
                  {isDirty && <p className={styles.pendingNote}>Input berubah. Klik “Jalankan Simulasi” untuk memperbarui hasil.</p>}
                  <div className={styles.resultSummary}>
                    <div><span>Nilai awal IHSG</span><strong>{formatID(BASE_IHSG)}</strong></div>
                    <div><span>Perubahan estimasi</span><strong className={result.totalImpact >= 0 ? styles.positiveText : styles.negativeText}>{formatSigned(result.totalImpact)} poin ({formatSigned(result.percentImpact, 3)}%)</strong></div>
                  </div>
                </>
              ) : (
                <div className={styles.emptyResult}>
                  <div><BarChart3 size={30} /></div>
                  <strong>Hasil simulasi akan muncul di sini</strong>
                  <p>Atur perubahan kondisi pasar, lalu klik <b>Jalankan Simulasi</b>.</p>
                </div>
              )}
            </section>

            <section className={styles.contributionPanel}>
              <h3>Kontribusi Perubahan terhadap IHSG</h3>
              <p>Menunjukkan dampak masing-masing perubahan berdasarkan perhitungan model.</p>
              {result ? (
                <>
                  <div className={styles.chartWrap}>
                    <ResponsiveContainer width="100%" height="100%">
                      <RechartsBarChart data={chartData} layout="vertical" margin={{ top: 4, right: 10, left: 2, bottom: 4 }}>
                        <XAxis type="number" tick={{ fill: "#718096", fontSize: 10 }} tickLine={false} axisLine={false} />
                        <YAxis type="category" dataKey="name" width={68} tick={{ fill: "#334155", fontSize: 12, fontWeight: 600 }} tickLine={false} axisLine={false} />
                        <ReferenceLine x={0} stroke="#aab6c4" />
                        <Tooltip formatter={(value) => [`${formatSigned(Number(value), 3)} poin`, "Dampak"]} />
                        <Bar dataKey="impact" radius={[4, 4, 4, 4]} barSize={18}>
                          {chartData.map((item) => <Cell key={item.name} fill={item.impact >= 0 ? "#39a96b" : "#d85c68"} />)}
                        </Bar>
                      </RechartsBarChart>
                    </ResponsiveContainer>
                  </div>
                  <div className={styles.contributionList}>
                    {result.contributions.map((item) => (
                      <div key={item.key}>
                        <span>{item.label}</span>
                        <strong className={item.impact >= 0 ? styles.positiveText : styles.negativeText}>{formatSigned(item.impact, 2)} poin</strong>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <div className={styles.chartPlaceholder}>Rincian kontribusi akan ditampilkan setelah simulasi dijalankan.</div>
              )}
            </section>
          </aside>
        </section>

        <section className={styles.disclaimer}>
          <Info size={18} />
          <p>Hasil merupakan simulasi sensitivitas berdasarkan koefisien model ARIMAX, bukan prediksi pasti atau hubungan sebab-akibat. Nilai acuan diambil dari observasi terakhir dataset; variabel global menggunakan data periode sebelumnya (lag-1).</p>
        </section>
      </main>
    </div>
  );
}
