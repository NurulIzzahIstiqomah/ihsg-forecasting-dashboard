
"use client";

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

import { forecastPreview, type ModelKey } from "@/lib/data";

const number = (v: number) =>
  new Intl.NumberFormat("id-ID", {
    maximumFractionDigits: 2,
  }).format(v);

function toDateKey(value: unknown): string {
  const raw = String(value ?? "").trim();

  // Format YYYY-MM-DD
  const iso = raw.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);

  if (iso) {
    return `${iso[1]}-${iso[2].padStart(2, "0")}-${iso[3].padStart(2, "0")}`;
  }

  // Format DD/MM/YYYY atau DD-MM-YYYY
  const local = raw.match(/^(\d{1,2})[/. -](\d{1,2})[/. -](\d{4})$/);

  if (local) {
    return `${local[3]}-${local[2].padStart(2, "0")}-${local[1].padStart(2, "0")}`;
  }

  // Format tanggal lain yang dapat dibaca JavaScript
  const parsed = new Date(raw);

  if (Number.isNaN(parsed.getTime())) {
    return "";
  }

  return [
    parsed.getFullYear(),
    String(parsed.getMonth() + 1).padStart(2, "0"),
    String(parsed.getDate()).padStart(2, "0"),
  ].join("-");
}

export default function ForecastChart({
  model,
  startDate,
  endDate,
}: {
  model: ModelKey;
  startDate: string;
  endDate: string;
}) {
  const filteredData = forecastPreview.filter((row) => {
    const date = toDateKey(row.date);

    return (
      date !== "" &&
      date >= startDate &&
      date <= endDate
    );
  });

  return (
    <div className="chart-wrap">
      {filteredData.length > 0 ? (
        <ResponsiveContainer width="100%" height={330}>
          <LineChart
            data={filteredData}
            margin={{
              top: 12,
              right: 18,
              left: 4,
              bottom: 4,
            }}
          >
            <CartesianGrid
              stroke="#edf1f6"
              strokeDasharray="4 4"
              vertical={false}
            />

            <XAxis
              dataKey="date"
              tickLine={false}
              axisLine={false}
              minTickGap={35}
              tick={{
                fill: "#8792a5",
                fontSize: 11,
              }}
            />

            <YAxis
              domain={["auto", "auto"]}
              tickFormatter={number}
              tickLine={false}
              axisLine={false}
              tick={{
                fill: "#8792a5",
                fontSize: 11,
              }}
              width={68}
            />

            <Tooltip
              formatter={(value, name) => [
                number(Number(value)),
                name,
              ]}
              labelStyle={{
                color: "#172b4d",
              }}
            />

            <Legend
              verticalAlign="top"
              align="right"
              height={34}
            />

            <Line
              name="IHSG Aktual"
              dataKey="actual"
              stroke="#172b4d"
              strokeWidth={2.5}
              dot={false}
              isAnimationActive={false}
            />

            <Line
              name={`Ramalan ${model}`}
              dataKey={model === "ARIMA" ? "arima" : "arimax"}
              stroke={model === "ARIMA" ? "#3267c8" : "#d34b55"}
              strokeWidth={2.1}
              strokeDasharray="6 4"
              dot={false}
              isAnimationActive={false}
            />
          </LineChart>
        </ResponsiveContainer>
      ) : (
        <div className="empty-chart">
          Tidak ada data pada rentang tanggal yang dipilih.
          Silakan pilih periode lainnya.
        </div>
      )}

      <p className="chart-note">
        Menampilkan {filteredData.length} observasi pada periode
        terpilih · Peramalan one-step-ahead.
      </p>
    </div>
  );
}
