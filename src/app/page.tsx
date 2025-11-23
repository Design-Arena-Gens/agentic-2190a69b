"use client";

import { useMemo, useState } from "react";
import { currencies, currencyLookup } from "@/lib/currencies";
import { useLocalStorage } from "@/hooks/use-local-storage";

type Anchor = "EUR" | "USD";
type Mode = "dzd-to-foreign" | "foreign-to-dzd";

const DEFAULT_DZD_PER_EUR = 150;
const DEFAULT_DZD_PER_USD = 140;

export default function Home() {
  const [tab, setTab] = useState<"converter" | "rates">("converter");
  const [anchor, setAnchor] = useState<Anchor>("EUR");
  const [mode, setMode] = useState<Mode>("dzd-to-foreign");
  const [amount, setAmount] = useState<string>("1000");
  const [currencyCode, setCurrencyCode] = useState<string>("USD");
  const [rates, setRates] = useLocalStorage("dzd-rates", {
    dzdPerEur: DEFAULT_DZD_PER_EUR,
    dzdPerUsd: DEFAULT_DZD_PER_USD,
  });

  const selectedCurrency = currencyLookup.get(currencyCode);

  const derived = useMemo(() => {
    const numericAmount = parseFloat(amount.replace(/[^0-9.]/g, ""));
    if (
      !selectedCurrency ||
      Number.isNaN(numericAmount) ||
      numericAmount < 0 ||
      rates.dzdPerEur <= 0 ||
      rates.dzdPerUsd <= 0
    ) {
      return null;
    }

    const currencyPerUsd = getCurrencyPerUsd(
      selectedCurrency.perEuro,
      rates.dzdPerEur,
      rates.dzdPerUsd,
    );

    if (anchor === "USD" && currencyPerUsd <= 0) {
      return null;
    }

    const formatCurrency = getCurrencyFormatter(selectedCurrency.code);
    const formatDzd = getDzdFormatter();

    if (mode === "dzd-to-foreign") {
      if (anchor === "EUR") {
        const eurAmount = numericAmount / rates.dzdPerEur;
        const converted = eurAmount * selectedCurrency.perEuro;
        return {
          sourceLabel: "DZD",
          targetLabel: `${selectedCurrency.code}`,
          result: converted,
          formattedResult: formatCurrency(converted),
          formattedSource: formatDzd(numericAmount),
          baseRate: `1 ${selectedCurrency.code} = ${formatDzd(
            getDzdPerCurrency(selectedCurrency.perEuro, rates.dzdPerEur),
          )}`,
          bridge: "EUR",
        };
      }

      const usdAmount = numericAmount / rates.dzdPerUsd;
      const converted = usdAmount * currencyPerUsd;
      return {
        sourceLabel: "DZD",
        targetLabel: `${selectedCurrency.code}`,
        result: converted,
        formattedResult: formatCurrency(converted),
        formattedSource: formatDzd(numericAmount),
        baseRate: `1 ${selectedCurrency.code} = ${formatDzd(
          getDzdPerCurrency(currencyPerUsd, rates.dzdPerUsd),
        )}`,
        bridge: "USD",
      };
    }

    if (anchor === "EUR") {
      const eurAmount = numericAmount / selectedCurrency.perEuro;
      const converted = eurAmount * rates.dzdPerEur;
      return {
        sourceLabel: selectedCurrency.code,
        targetLabel: "DZD",
        result: converted,
        formattedResult: formatDzd(converted),
        formattedSource: formatCurrency(numericAmount),
        baseRate: `1 ${selectedCurrency.code} = ${formatDzd(
          getDzdPerCurrency(selectedCurrency.perEuro, rates.dzdPerEur),
        )}`,
        bridge: "EUR",
      };
    }

    const usdAmount = numericAmount / currencyPerUsd;
    const converted = usdAmount * rates.dzdPerUsd;
    return {
      sourceLabel: selectedCurrency.code,
      targetLabel: "DZD",
      result: converted,
      formattedResult: formatDzd(converted),
      formattedSource: formatCurrency(numericAmount),
      baseRate: `1 ${selectedCurrency.code} = ${formatDzd(
        getDzdPerCurrency(currencyPerUsd, rates.dzdPerUsd),
      )}`,
      bridge: "USD",
    };
  }, [amount, selectedCurrency, rates, mode, anchor]);

  const usdToEur =
    rates.dzdPerUsd > 0 && rates.dzdPerEur > 0
      ? rates.dzdPerUsd / rates.dzdPerEur
      : 0;
  const eurToUsd = usdToEur > 0 ? 1 / usdToEur : 0;

  return (
    <div className="flex min-h-screen justify-center bg-slate-950/95 px-4 py-10 text-slate-100">
      <div className="flex w-full max-w-4xl flex-col gap-6 rounded-4xl bg-slate-900/60 p-6 shadow-[0_12px_60px_-25px_rgba(0,0,0,0.8)] backdrop-blur">
        <header className="flex flex-col gap-1">
          <p className="text-sm uppercase tracking-[0.35em] text-slate-400">
            DZD FX PAD
          </p>
          <h1 className="text-3xl font-semibold text-white">Exchange Studio</h1>
        </header>

        <div className="grid grid-cols-2 gap-2 rounded-3xl bg-slate-800/70 p-1 text-sm text-slate-300">
          <button
            type="button"
            className={`rounded-3xl px-4 py-2 font-medium tracking-wide transition ${
              tab === "converter"
                ? "bg-slate-100 text-slate-950 shadow-[inset_0_-4px_0_rgba(0,0,0,0.15)]"
                : "hover:bg-slate-700/80"
            }`}
            onClick={() => setTab("converter")}
          >
            Converter
          </button>
          <button
            type="button"
            className={`rounded-3xl px-4 py-2 font-medium tracking-wide transition ${
              tab === "rates"
                ? "bg-slate-100 text-slate-950 shadow-[inset_0_-4px_0_rgba(0,0,0,0.15)]"
                : "hover:bg-slate-700/80"
            }`}
            onClick={() => setTab("rates")}
          >
            Rate Desk
          </button>
        </div>

        {tab === "converter" ? (
          <section className="grid gap-6 md:grid-cols-[1.3fr_1fr]">
            <div className="flex flex-col gap-4 rounded-3xl border border-slate-700/60 bg-slate-900/80 p-5">
              <div className="flex items-center justify-between text-xs uppercase tracking-[0.4em] text-slate-500">
                <span>Mode</span>
                <span>{anchor}-anchored</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setMode("dzd-to-foreign")}
                  className={`rounded-3xl border border-slate-600/50 px-3 py-2 text-left text-sm font-semibold transition ${
                    mode === "dzd-to-foreign"
                      ? "bg-slate-100 text-slate-900"
                      : "bg-slate-800/60 text-slate-300 hover:bg-slate-700/70"
                  }`}
                >
                  DZD ➝ FX
                </button>
                <button
                  type="button"
                  onClick={() => setMode("foreign-to-dzd")}
                  className={`rounded-3xl border border-slate-600/50 px-3 py-2 text-left text-sm font-semibold transition ${
                    mode === "foreign-to-dzd"
                      ? "bg-slate-100 text-slate-900"
                      : "bg-slate-800/60 text-slate-300 hover:bg-slate-700/70"
                  }`}
                >
                  FX ➝ DZD
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {(["EUR", "USD"] as const).map((option) => (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setAnchor(option)}
                    className={`rounded-3xl border border-slate-700 px-3 py-2 text-sm font-semibold transition ${
                      anchor === option
                        ? "bg-emerald-300 text-slate-900 shadow-[inset_0_-4px_0_rgba(0,0,0,0.2)]"
                        : "bg-slate-800/70 text-slate-200 hover:bg-slate-700"
                    }`}
                  >
                    Anchor {option}
                  </button>
                ))}
              </div>

              <div className="space-y-2 rounded-3xl bg-slate-950/60 p-4">
                <label
                  htmlFor="amount"
                  className="flex items-center justify-between text-[0.65rem] uppercase tracking-[0.5em] text-slate-500"
                >
                  <span>Input</span>
                  <span>{mode === "dzd-to-foreign" ? "DZD" : currencyCode}</span>
                </label>
                <input
                  id="amount"
                  inputMode="decimal"
                  value={amount}
                  onChange={(event) => setAmount(event.target.value)}
                  className="w-full rounded-2xl border border-transparent bg-transparent text-right text-4xl font-semibold tracking-tight text-slate-100 outline-none focus:border-emerald-300 focus:bg-slate-900/80"
                />
              </div>

              <div className="space-y-2 rounded-3xl bg-slate-950/60 p-4">
                <label className="flex items-center justify-between text-[0.65rem] uppercase tracking-[0.5em] text-slate-500">
                  <span>Currency</span>
                  <span>{anchor} bridge</span>
                </label>
                <select
                  className="w-full rounded-2xl border border-slate-700 bg-slate-900/70 px-4 py-3 text-lg font-semibold text-slate-100 focus:border-emerald-300 focus:outline-none"
                  value={currencyCode}
                  onChange={(event) => setCurrencyCode(event.target.value)}
                >
                  {currencies.map((currency) => (
                    <option key={currency.code} value={currency.code}>
                      {currency.code} · {currency.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex flex-col gap-4 rounded-3xl border border-emerald-200/30 bg-emerald-200/10 p-5">
              <div className="space-y-1">
                <p className="text-xs uppercase tracking-[0.4em] text-emerald-200/70">
                  Output
                </p>
                <div className="flex items-end justify-between rounded-3xl bg-slate-100 p-6 text-slate-900 shadow-[inset_0_-14px_25px_rgba(0,0,0,0.08)]">
                  <div>
                    <div className="text-sm font-semibold uppercase tracking-[0.35em] text-slate-500">
                      {derived?.targetLabel ?? "—"}
                    </div>
                    <div className="text-xs uppercase text-slate-400">
                      via {derived?.bridge ?? "—"}
                    </div>
                  </div>
                  <div className="text-right text-4xl font-semibold tracking-tight">
                    {derived ? derived.formattedResult : "0.00"}
                  </div>
                </div>
              </div>

              <dl className="grid gap-3 rounded-3xl bg-slate-900/70 p-4 text-sm text-slate-200">
                <div className="flex items-center justify-between">
                  <dt className="text-xs uppercase tracking-[0.4em] text-slate-500">
                    Base Amount
                  </dt>
                  <dd className="font-semibold">
                    {derived ? derived.formattedSource : "0.00 DZD"}
                  </dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-xs uppercase tracking-[0.4em] text-slate-500">
                    Rate Snapshot
                  </dt>
                  <dd className="font-semibold text-emerald-200">
                    {derived?.baseRate ?? "Define rates first"}
                  </dd>
                </div>
              </dl>

              <div className="rounded-3xl bg-slate-900/70 p-4 text-xs text-slate-400">
                <p className="uppercase tracking-[0.4em] text-slate-500">
                  Cross
                </p>
                <p className="mt-1 font-medium text-slate-200">
                  1 EUR ≈ {eurToUsd > 0 ? eurToUsd.toFixed(4) : "—"} USD · 1 USD
                  ≈ {usdToEur > 0 ? usdToEur.toFixed(4) : "—"} EUR
                </p>
              </div>
            </div>
          </section>
        ) : (
          <section className="flex flex-col gap-6 rounded-3xl border border-slate-700/70 bg-slate-900/70 p-6">
            <div className="grid gap-5 md:grid-cols-2">
              <RateInput
                label="1 EUR in DZD"
                value={rates.dzdPerEur}
                onChange={(value) =>
                  setRates((current) => ({ ...current, dzdPerEur: value }))
                }
                accent="emerald"
              />
              <RateInput
                label="1 USD in DZD"
                value={rates.dzdPerUsd}
                onChange={(value) =>
                  setRates((current) => ({ ...current, dzdPerUsd: value }))
                }
                accent="cyan"
              />
            </div>

            <div className="rounded-3xl border border-slate-800 bg-slate-950/60 p-4">
              <p className="text-xs uppercase tracking-[0.4em] text-slate-500">
                Quick Snapshot
              </p>
              <div className="mt-4 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                {currencies
                  .filter((entry) => entry.code !== "EUR")
                  .slice(0, 6)
                  .map((entry) => {
                    const dzdPerUnit = getDzdPerCurrency(
                      entry.perEuro,
                      rates.dzdPerEur,
                    );
                    return (
                      <div
                        key={entry.code}
                        className="flex flex-col gap-1 rounded-3xl bg-slate-900/80 p-4"
                      >
                        <span className="text-xs uppercase tracking-[0.35em] text-slate-500">
                          {entry.code}
                        </span>
                        <span className="text-lg font-semibold text-white">
                          {formatDzdValue(dzdPerUnit)}
                        </span>
                        <span className="text-xs text-slate-500">
                          {entry.name}
                        </span>
                      </div>
                    );
                  })}
              </div>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

type RateInputProps = {
  label: string;
  value: number;
  onChange: (value: number) => void;
  accent: "emerald" | "cyan";
};

function RateInput({ label, value, onChange, accent }: RateInputProps) {
  const accentClass =
    accent === "emerald"
      ? "focus:border-emerald-300 focus:bg-slate-900/80"
      : "focus:border-cyan-300 focus:bg-slate-900/80";

  return (
    <label className="flex flex-col gap-3 rounded-3xl border border-slate-700/70 bg-slate-950/70 p-5 text-sm text-slate-300">
      <span className="text-xs uppercase tracking-[0.4em] text-slate-500">
        {label}
      </span>
      <input
        type="number"
        min={0}
        step="0.01"
        value={value}
        onChange={(event) => onChange(Number(event.target.value) || 0)}
        className={`rounded-3xl border border-transparent bg-slate-900 px-4 py-3 text-2xl font-semibold text-white outline-none ${accentClass}`}
      />
    </label>
  );
}

function getCurrencyPerUsd(
  currencyPerEuro: number,
  dzdPerEur: number,
  dzdPerUsd: number,
) {
  if (dzdPerEur <= 0 || dzdPerUsd <= 0) {
    return 0;
  }
  const usdToEur = dzdPerUsd / dzdPerEur;
  return currencyPerEuro * usdToEur;
}

function getDzdPerCurrency(perBase: number, dzdPerBase: number) {
  if (perBase <= 0) {
    return 0;
  }
  return (dzdPerBase / perBase);
}

function getCurrencyFormatter(currency: string) {
  const formatter = new Intl.NumberFormat("en-US", {
    style: "decimal",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  return (value: number) => `${formatter.format(value)} ${currency}`;
}

function getDzdFormatter() {
  const formatter = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "DZD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  return (value: number) => formatter.format(value);
}

function formatDzdValue(value: number) {
  if (value <= 0 || Number.isNaN(value)) {
    return "—";
  }
  const formatter = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "DZD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return formatter.format(value);
}
