"use client";
import { useState, useEffect } from "react";

export default function LotSizeDashboard() {
  const [equity, setEquity] = useState<number>(5670);
  const [riskPct, setRiskPct] = useState<number>(1);
  const [pips, setPips] = useState<number>(2.5);
  const [pair, setPair] = useState<string>("GBPUSD");
  const [useCustom, setUseCustom] = useState<boolean>(false);
  const [pipMode, setPipMode] = useState<"value" | "size">("value");
  const [customPipValue, setCustomPipValue] = useState<number>(10);
  const [tickSize, setTickSize] = useState<number>(1);

  const defaultPipValues: Record<string, number> = {
    GBPUSD: 10,
    EURUSD: 10,
    USDJPY: 9.13,
    XAUUSD: 1,
    US100: 1,
    US30: 1,
    GER40: 1,
    US500: 1,
    DE40: 1,
    JP225: 1,
  };

  const indexPairs = ["US100", "US30", "US500", "DE40", "JP225"];

  useEffect(() => {
    if (indexPairs.includes(pair)) {
      setCustomPipValue(1 / tickSize);
    }
  }, [tickSize, pair]);

  let pipValue = useCustom ? customPipValue : defaultPipValues[pair] ?? 0;
  if (pipMode === "size") pipValue = customPipValue * 100000;

  function calc() {
    if (!equity || !pips) return null;

    const riskAmount = equity * (riskPct / 100);
    const dollarPerPip = riskAmount / pips;
    const lotSize = dollarPerPip / pipValue;

    return {
      riskAmount,
      dollarPerPip,
      lotSize,
      rounded: (Math.round(lotSize * 100) / 100).toFixed(2),
    };
  }

  const result = calc();

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#061529] to-black p-8 text-white">
      {/* DASHBOARD HEADER */}
      <header className="flex justify-between items-center mb-10">
        <h1 className="text-3xl font-bold text-blue-300 drop-shadow-xl">
          Lot Size Dashboard
        </h1>

        <div className="px-6 py-2 bg-white/10 backdrop-blur-xl rounded-xl border border-white/20 shadow-xl text-gold-300">
          Welcome, <span className="text-blue-300 font-semibold">Yonatan</span>
        </div>
      </header>

      {/* MAIN LAYOUT */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* LEFT SIDE FORM */}
        <div className="md:col-span-2 bg-white/10 backdrop-blur-xl border border-white/20 p-6 rounded-2xl shadow-2xl space-y-6">
          <h2 className="text-xl font-semibold text-blue-200">Inputs</h2>

          {/* INPUT GRID */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <InputBox
              label="Equity (USD)"
              value={equity}
              setValue={setEquity}
            />
            <InputBox label="Risk (%)" value={riskPct} setValue={setRiskPct} />
            <InputBox
              label="Stop-loss (pips)"
              value={pips}
              setValue={setPips}
            />

            {/* PAIR SELECT */}
            <div className="flex flex-col text-blue-200">
              <span className="mb-1">Pair / Instrument</span>
              <select
                value={pair}
                onChange={(e) => setPair(e.target.value)}
                className="p-3 bg-blue-950/40 rounded-xl border border-blue-700 text-blue-100"
              >
                {Object.keys(defaultPipValues).map((k) => (
                  <option key={k} value={k}>
                    {k}
                  </option>
                ))}
              </select>
            </div>

            {/* TICK SIZE IF INDEX */}
            {indexPairs.includes(pair) && (
              <InputBox
                label="Index Tick Size"
                value={tickSize}
                setValue={setTickSize}
              />
            )}

            {/* PIP MODE */}
            <div className="flex flex-col text-blue-200">
              <span className="mb-1">Pip Input Type</span>
              <select
                value={pipMode}
                onChange={(e) => setPipMode(e.target.value as "value" | "size")}
                className="p-3 bg-blue-950/40 rounded-xl border border-blue-700 text-blue-100"
              >
                <option value="value">USD per pip</option>
                <option value="size">Pip size (0.0001)</option>
              </select>
            </div>

            {/* CUSTOM PIP CHECKBOX */}
            <label className="flex items-center gap-2 text-blue-200 mt-2">
              <input
                type="checkbox"
                checked={useCustom}
                onChange={(e) => setUseCustom(e.target.checked)}
              />
              Use custom pip value
            </label>

            {useCustom && (
              <InputBox
                label={`Custom Pip (${
                  pipMode === "value" ? "USD per pip" : "pip size"
                })`}
                value={customPipValue}
                setValue={setCustomPipValue}
              />
            )}
          </div>
        </div>

        {/* RESULTS CARD */}
        <div className="bg-white/10 backdrop-blur-xl border border-white/20 p-6 rounded-2xl shadow-2xl">
          <h2 className="text-xl font-semibold text-blue-200 mb-4">Results</h2>

          {!result && <p className="text-blue-300">Enter values...</p>}

          {result && (
            <div className="space-y-4 text-blue-200 text-lg">
              <ResultItem
                label="Risk Amount"
                value={`$${result.riskAmount.toFixed(2)}`}
              />
              <ResultItem
                label="Dollar Per Pip"
                value={`$${result.dollarPerPip.toFixed(4)}`}
              />
              <ResultItem label="Pip Value" value={`$${pipValue.toFixed(5)}`} />
              <ResultItem
                label="Lot Size (exact)"
                value={result.lotSize.toFixed(6)}
              />
              <div className="flex justify-between text-xl font-bold text-blue-100 pt-3 border-t border-blue-800">
                <span>Suggested Lot:</span>
                <span>{result.rounded}</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* Small Reusable Input Component */
function InputBox({
  label,
  value,
  setValue,
}: {
  label: string;
  value: number;
  setValue: (n: number) => void;
}) {
  return (
    <label className="flex flex-col text-blue-200">
      {label}
      <input
        type="number"
        value={value}
        onChange={(e) => setValue(Number(e.target.value))}
        className="mt-1 p-3 bg-blue-950/40 border border-blue-700 rounded-xl text-blue-100"
      />
    </label>
  );
}

/* Result Line Component */
function ResultItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between">
      <span>{label}</span>
      <span>{value}</span>
    </div>
  );
}
