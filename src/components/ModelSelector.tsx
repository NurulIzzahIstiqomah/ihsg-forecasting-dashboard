
"use client";

import type { ModelKey } from "@/lib/data";

interface ModelSelectorProps {
  value: ModelKey;
  onChange: (value: ModelKey) => void;
}

export default function ModelSelector({
  value,
  onChange,
}: ModelSelectorProps) {
  const handleChange = (
  event: React.ChangeEvent<HTMLSelectElement>
) => {
  const selectedModel = event.target.value as ModelKey;

  console.log("Model dipilih:", selectedModel);
  onChange(selectedModel);
};

  return (
    <label className="model-select-wrap">
      <span>MODEL YANG DITAMPILKAN</span>

      <select value={value} onChange={handleChange}>
        <option value="ARIMAX">
          ARIMAX (5, 1, 0) · Dengan variabel global
        </option>

        <option value="ARIMA">
          ARIMA (5, 1, 0) · Historis IHSG
        </option>
      </select>
    </label>
  );
}
