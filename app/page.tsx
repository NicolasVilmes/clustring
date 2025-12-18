"use client";

import { useMemo, useState } from "react";
import {
  AlertCircle,
  DollarSign,
  Loader2,
  PiggyBank,
  RefreshCw,
  Sparkles,
  TrendingUp,
  User,
  CreditCard,
  Zap,
  Award,
  LineChart,
  Shield,
  Target,
  Percent,
  Bell,
  ShoppingBag,
} from "lucide-react";
import {
  BASE_RECOMMENDATIONS_BY_CLUSTER,
  OVERRIDE_RECOMMENDATIONS,
  RECOMMENDATION_THRESHOLDS,
  type RecommendationItem,
} from "@/lib/clustering";

interface FormData {
  edad: string;
  ingresos: string;
  spendingScore: number;
  ahorros: string;
}

interface PredictionResult {
  cluster_id: number;
  cluster_name: string;
  affinity: number;
  distances: {
    d1: number;
    d2: number;
  };
};

const badgeStyles: Record<string, string> = {
  Recomendado: "bg-emerald-500/15 text-emerald-300 border-emerald-400/20",
  Popular: "bg-blue-500/15 text-blue-300 border-blue-400/20",
  Premium: "bg-amber-500/15 text-amber-300 border-amber-400/20",
};

const affinityLabel = (affinity: number | null) => {
  if (affinity === null) return "Sin datos";
  if (affinity >= 80) return "Perfil bien definido";
  if (affinity >= 60) return "Perfil predominante";
  if (affinity >= 40) return "Perfil mixto";
  return "Perfil en transición";
};

const AffinityMeter = ({ affinity }: { affinity: number | null }) => {
  const percentage = affinity === null ? 0 : Math.round(affinity);
  const displayValue = affinity === null ? "—" : `${percentage}%`;

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-sm text-slate-400">
        <span>Afinidad con el perfil</span>
        <span className="font-semibold text-[#f2d184]">{displayValue}</span>
      </div>
      <div className="h-2 rounded-full bg-white/10 overflow-hidden">
        <div
          className="h-full rounded-full bg-gradient-to-r from-[#2fb6a6] via-[#d8b25d] to-[#f2d184] shadow-[0_0_16px_rgba(216,178,93,0.6)]"
          style={{ width: `${percentage}%` }}
        />
      </div>
      <p className="text-xs text-slate-500">{affinityLabel(affinity)}</p>
    </div>
  );
};

const Segmentacion = () => {
  const [formData, setFormData] = useState<FormData>({
    edad: "",
    ingresos: "",
    spendingScore: 50,
    ahorros: "",
  });

  const [errors, setErrors] = useState<Partial<Record<keyof FormData, string>>>(
    {}
  );
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<PredictionResult | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);

  const validate = (): boolean => {
    const newErrors: Partial<Record<keyof FormData, string>> = {};

    if (!formData.edad || parseFloat(formData.edad) <= 0) {
      newErrors.edad = "La edad es obligatoria";
    } else if (parseFloat(formData.edad) > 120) {
      newErrors.edad = "Ingrese una edad válida";
    }

    if (!formData.ingresos || parseFloat(formData.ingresos) < 0) {
      newErrors.ingresos = "Los ingresos son obligatorios";
    }

    if (formData.spendingScore < 1 || formData.spendingScore > 100) {
      newErrors.spendingScore = "El score debe estar entre 1 y 100";
    }

    if (!formData.ahorros || parseFloat(formData.ahorros) < 0) {
      newErrors.ahorros = "Los ahorros son obligatorios";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;

    setIsLoading(true);
    setApiError(null);
    setResult(null);

    try {
      const response = await fetch("/api/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          edad: parseFloat(formData.edad),
          ingresos: parseFloat(formData.ingresos),
          spendingScore: formData.spendingScore,
          ahorros: parseFloat(formData.ahorros),
        }),
      });

      if (!response.ok) {
        throw new Error("Error en la respuesta del servidor");
      }

      const data: PredictionResult = await response.json();
      setResult(data);
    } catch {
      setApiError("Error al procesar. Intente nuevamente.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleClear = () => {
    setFormData({ edad: "", ingresos: "", spendingScore: 50, ahorros: "" });
    setErrors({});
    setResult(null);
    setApiError(null);
  };

  const categoryProducts = useMemo(() => {
    if (!result) return null;

    const base = BASE_RECOMMENDATIONS_BY_CLUSTER[result.cluster_id] ?? [];
    const extras: RecommendationItem[] = [];
    const savings = parseFloat(formData.ahorros);
    const income = parseFloat(formData.ingresos);

    if (
      Number.isFinite(savings) &&
      savings >= RECOMMENDATION_THRESHOLDS.savingsHigh
    ) {
      extras.push(OVERRIDE_RECOMMENDATIONS.savingsHigh);
    }

    if (
      Number.isFinite(income) &&
      income >= RECOMMENDATION_THRESHOLDS.incomePremium
    ) {
      extras.push(OVERRIDE_RECOMMENDATIONS.incomePremium);
    }

    const spendingScore = formData.spendingScore;
    const filteredBase =
      Number.isFinite(spendingScore) &&
      spendingScore < RECOMMENDATION_THRESHOLDS.lowSpendingScore
        ? base.filter((item) => item.id !== "linea-credito-preaprobada")
        : base;

    const seen = new Set<string>();
    return [...filteredBase, ...extras].filter((product) => {
      if (seen.has(product.id)) return false;
      seen.add(product.id);
      return true;
    });
  }, [
    formData.ahorros,
    formData.ingresos,
    formData.spendingScore,
    result,
  ]);

  const affinityValue = result ? result.affinity : null;

  const iconMap: Record<RecommendationItem["icon"], React.ReactNode> = {
    "credit-card": <CreditCard className="h-5 w-5" />,
    zap: <Zap className="h-5 w-5" />,
    award: <Award className="h-5 w-5" />,
    chart: <LineChart className="h-5 w-5" />,
    shield: <Shield className="h-5 w-5" />,
    target: <Target className="h-5 w-5" />,
    percent: <Percent className="h-5 w-5" />,
    bell: <Bell className="h-5 w-5" />,
    bag: <ShoppingBag className="h-5 w-5" />,
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#0b0f16] text-white">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -top-28 left-1/2 h-80 w-[520px] -translate-x-1/2 rounded-full bg-[#1a2c45]/60 blur-[140px]" />
        <div className="absolute bottom-0 right-0 h-80 w-80 translate-x-1/3 rounded-full bg-[#1b1f2b]/80 blur-[120px]" />
        <div className="absolute inset-0 bg-[radial-gradient(60%_60%_at_50%_0%,rgba(216,178,93,0.12),transparent)]" />
      </div>

      <main className="relative z-10 px-4 pb-16 pt-10">
        <section className="mx-auto max-w-5xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#d8b25d]/40 bg-[#d8b25d]/10 px-4 py-2 text-sm text-[#f2d184] shadow-[0_8px_30px_rgba(216,178,93,0.2)]">
            <Sparkles className="h-4 w-4" />
            Inteligencia Financiera
          </div>

          <h1 className="mt-6 text-4xl font-semibold tracking-tight md:text-6xl">
            <span className="block font-[var(--font-display)] text-[#d8b25d]">
              Perfil Financiero
            </span>
            <span className="block font-[var(--font-display)] text-white">
              Inteligente
            </span>
          </h1>

          <p className="mx-auto mt-4 max-w-2xl text-base text-slate-400 md:text-lg">
            Segmentación automática para recomendar productos según tu
            comportamiento financiero.
          </p>
        </section>

        <section className="mx-auto mt-10 max-w-5xl">
          <div className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-[0_20px_80px_rgba(0,0,0,0.55)] backdrop-blur-xl md:p-8">
            <div className="mb-6 flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#d8b25d]/20 text-[#f2d184]">
                <User className="h-4 w-4" />
              </div>
              <h2 className="text-lg font-semibold">Datos del Cliente</h2>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <div>
                <label className="mb-2 block text-sm text-slate-400">Edad</label>
                <div className="relative">
                  <User className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                  <input
                    type="number"
                    placeholder="25"
                    value={formData.edad}
                    onChange={(e) =>
                      setFormData({ ...formData, edad: e.target.value })
                    }
                    className={`w-full rounded-xl border bg-[#121826] py-3 pl-11 pr-4 text-sm text-white placeholder:text-slate-500 shadow-inner focus:border-[#d8b25d]/60 focus:outline-none focus:ring-2 focus:ring-[#d8b25d]/20 ${
                      errors.edad ? "border-rose-500/60" : "border-white/10"
                    }`}
                  />
                </div>
                {errors.edad && (
                  <p className="mt-2 flex items-center gap-1 text-xs text-rose-300">
                    <AlertCircle className="h-3 w-3" />
                    {errors.edad}
                  </p>
                )}
              </div>

              <div>
                <label className="mb-2 block text-sm text-slate-400">
                  Ingresos Mensuales (USD)
                </label>
                <div className="relative">
                  <DollarSign className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                  <input
                    type="number"
                    placeholder="5000"
                    value={formData.ingresos}
                    onChange={(e) =>
                      setFormData({ ...formData, ingresos: e.target.value })
                    }
                    className={`w-full rounded-xl border bg-[#121826] py-3 pl-11 pr-4 text-sm text-white placeholder:text-slate-500 shadow-inner focus:border-[#d8b25d]/60 focus:outline-none focus:ring-2 focus:ring-[#d8b25d]/20 ${
                      errors.ingresos ? "border-rose-500/60" : "border-white/10"
                    }`}
                  />
                </div>
                {errors.ingresos && (
                  <p className="mt-2 flex items-center gap-1 text-xs text-rose-300">
                    <AlertCircle className="h-3 w-3" />
                    {errors.ingresos}
                  </p>
                )}
              </div>

              <div>
                <label className="mb-2 block text-sm text-slate-400">
                  Spending Score (1-100)
                </label>
                <div className="space-y-2">
                  <div className="relative">
                    <TrendingUp className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                    <input
                      type="number"
                      min="1"
                      max="100"
                      value={formData.spendingScore}
                      onChange={(e) => {
                        const value = Math.max(
                          1,
                          Math.min(100, parseInt(e.target.value) || 1)
                        );
                        setFormData({ ...formData, spendingScore: value });
                      }}
                      className={`w-full rounded-xl border bg-[#121826] py-3 pl-11 pr-4 text-sm text-white placeholder:text-slate-500 shadow-inner focus:border-[#d8b25d]/60 focus:outline-none focus:ring-2 focus:ring-[#d8b25d]/20 ${
                        errors.spendingScore
                          ? "border-rose-500/60"
                          : "border-white/10"
                      }`}
                    />
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="100"
                    value={formData.spendingScore}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        spendingScore: parseInt(e.target.value),
                      })
                    }
                    className="h-2 w-full cursor-pointer appearance-none rounded-full bg-white/10 accent-[#d8b25d]"
                  />
                </div>
                {errors.spendingScore && (
                  <p className="mt-2 flex items-center gap-1 text-xs text-rose-300">
                    <AlertCircle className="h-3 w-3" />
                    {errors.spendingScore}
                  </p>
                )}
              </div>

              <div>
                <label className="mb-2 block text-sm text-slate-400">
                  Ahorros (USD)
                </label>
                <div className="relative">
                  <PiggyBank className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                  <input
                    type="number"
                    placeholder="52222"
                    value={formData.ahorros}
                    onChange={(e) =>
                      setFormData({ ...formData, ahorros: e.target.value })
                    }
                    className={`w-full rounded-xl border bg-[#121826] py-3 pl-11 pr-4 text-sm text-white placeholder:text-slate-500 shadow-inner focus:border-[#d8b25d]/60 focus:outline-none focus:ring-2 focus:ring-[#d8b25d]/20 ${
                      errors.ahorros ? "border-rose-500/60" : "border-white/10"
                    }`}
                  />
                </div>
                {errors.ahorros && (
                  <p className="mt-2 flex items-center gap-1 text-xs text-rose-300">
                    <AlertCircle className="h-3 w-3" />
                    {errors.ahorros}
                  </p>
                )}
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div className="w-full md:max-w-xs">
                <AffinityMeter affinity={affinityValue} />
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  onClick={handleSubmit}
                  disabled={isLoading}
                  className="flex min-w-[180px] items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#d8b25d] to-[#b98a34] px-6 py-3 text-sm font-semibold text-[#1b1304] shadow-[0_10px_30px_rgba(216,178,93,0.35)] transition hover:-translate-y-0.5 hover:shadow-[0_16px_40px_rgba(216,178,93,0.45)] disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Procesando…
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4" />
                      Identificar Perfil
                    </>
                  )}
                </button>
                <button
                  onClick={handleClear}
                  className="flex items-center justify-center gap-2 rounded-full border border-white/15 px-5 py-3 text-sm text-white/80 transition hover:border-white/30 hover:text-white"
                >
                  <RefreshCw className="h-4 w-4" />
                  Limpiar
                </button>
              </div>
            </div>

            {apiError && (
              <div className="mt-4 flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
                <AlertCircle className="h-4 w-4" />
                {apiError}
              </div>
            )}
          </div>
        </section>

        <section className="mx-auto mt-10 max-w-6xl px-1">
          <div className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-[0_24px_70px_rgba(0,0,0,0.4)] backdrop-blur-xl md:p-8">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-[0.32em] text-slate-500">
                  Recomendaciones
                </p>
                <h2 className="mt-2 text-2xl font-semibold text-white">
                  Productos financieros sugeridos
                </h2>
                <p className="mt-2 text-sm text-slate-400">
                  Seleccionados según tu perfil con enfoque fintech premium.
                </p>
              </div>
              {result && (
                <span className="hidden rounded-full border border-[#d8b25d]/30 bg-[#d8b25d]/10 px-4 py-2 text-xs font-semibold text-[#f2d184] md:inline-flex">
                  {result.cluster_name}
                </span>
              )}
            </div>

            {!categoryProducts && (
              <div className="mt-8 rounded-2xl border border-white/10 bg-[#101624] px-6 py-12 text-center text-slate-400">
                Seleccione un perfil para ver recomendaciones personalizadas.
              </div>
            )}

            {categoryProducts && (
              <div
                key={result?.cluster_id}
                className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3 animate-fade-in"
              >
                {categoryProducts.map((product, index) => (
                  <article
                    key={`${product.id}-${index}`}
                    className={`group relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-white/10 via-white/5 to-transparent p-6 shadow-[0_16px_40px_rgba(0,0,0,0.35)] transition duration-300 hover:-translate-y-1 hover:border-[#d8b25d]/40 hover:shadow-[0_24px_60px_rgba(0,0,0,0.45)] ${
                      index === 0 ? "lg:col-span-1" : ""
                    }`}
                  >
                    <div className="absolute inset-0 opacity-0 transition duration-300 group-hover:opacity-100">
                      <div className="absolute -right-10 top-8 h-24 w-24 rounded-full bg-[#d8b25d]/20 blur-[40px]" />
                    </div>

                    <div className="relative z-10 flex items-center justify-between">
                      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0f1524] text-[#f2d184] shadow-[0_10px_20px_rgba(0,0,0,0.25)]">
                        {iconMap[product.icon]}
                      </div>
                      {product.badge && (
                        <span
                          className={`rounded-full border px-3 py-1 text-xs font-semibold ${badgeStyles[product.badge]}`}
                        >
                          {product.badge}
                        </span>
                      )}
                    </div>

                    <h3 className="relative z-10 mt-5 text-lg font-semibold text-white">
                      {product.title}
                    </h3>
                    <p className="relative z-10 mt-2 text-sm text-slate-400">
                      {product.description}
                    </p>

                    <div className="relative z-10 mt-6 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.28em] text-[#d8b25d]">
                      Ver detalle
                      <span className="inline-block h-1 w-1 rounded-full bg-[#d8b25d]" />
                    </div>

                    {index === 0 && (
                      <div className="relative z-10 mt-4 inline-flex items-center rounded-full border border-[#d8b25d]/30 bg-[#d8b25d]/10 px-3 py-1 text-xs font-semibold text-[#f2d184]">
                        Producto principal
                      </div>
                    )}
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
};

export default Segmentacion;
