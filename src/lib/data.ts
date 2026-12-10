import forecastRows from "@/data/forecast-test.json";
export type ModelKey = "ARIMA" | "ARIMAX";
export const modelInfo = {
  ARIMA: {
    name: "ARIMA(5, 1, 0)", description: "Peramalan berdasarkan pola historis IHSG.",
    mape: "1,0935%", rmse: "109,9888", mse: "12.097,5436",
    insight: "ARIMA menggunakan pola historis IHSG sebagai dasar peramalan. Model ini menjadi pembanding untuk mengukur tambahan manfaat informasi pasar global."
  },
  ARIMAX: {
    name: "ARIMAX(5, 1, 0)", description: "Peramalan IHSG dengan informasi pasar global sesi sebelumnya.",
    mape: "1,0832%", rmse: "109,1599", mse: "11.915,8840",
    insight: "ARIMAX menghasilkan nilai kesalahan yang sedikit lebih rendah daripada ARIMA. Hasil ini menunjukkan tambahan variabel global memberi peningkatan akurasi, tetapi besar peningkatannya relatif kecil."
  }
} satisfies Record<ModelKey, { name: string; description: string; mape: string; rmse: string; mse: string; insight: string }>;
export const forecastPreview = forecastRows;
