import { NextResponse } from "next/server";
import model from "@/model/model_kmeans.json";
import { CANONICAL_CLUSTER_LABELS } from "@/lib/clustering";

type ModelData = {
  feature_order: string[];
  scaler_mean: number[];
  scaler_scale: number[];
  centroids: number[][];
  cluster_to_label: Record<string, string>;
};

type PredictRequest = {
  edad: number;
  ingresos: number; // mensal
  spendingScore: number; // 0..100
  ahorros: number;
};

const typedModel = model as ModelData;

const buildRawFeatureVector = (body: PredictRequest) => {
  const annualIncome = body.ingresos * 12;

  const featureMap: Record<string, number> = {
    Age: body.edad,
    Income: annualIncome,
    SpendingScore: body.spendingScore / 100,
    Savings: body.ahorros,
  };

  return typedModel.feature_order.map((feature) => {
    if (!(feature in featureMap)) {
      throw new Error(`Feature ausente: ${feature}`);
    }
    const v = featureMap[feature];
    if (!Number.isFinite(v)) {
      throw new Error(`Feature inválida: ${feature}`);
    }
    return v;
  });
};

const zscore = (x: number[], mean: number[], scale: number[]) => {
  if (x.length !== mean.length || x.length !== scale.length) {
    throw new Error("Scaler inválido: dimensões incompatíveis");
  }
  return x.map((v, i) => {
    const s = scale[i];
    return (v - mean[i]) / (s === 0 ? 1 : s);
  });
};

const euclideanDistance = (a: number[], b: number[]) => {
  let sum = 0;
  for (let i = 0; i < a.length; i += 1) {
    const diff = a[i] - b[i];
    sum += diff * diff;
  }
  return Math.sqrt(sum);
};

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

export async function POST(request: Request) {
  let payload: PredictRequest;

  try {
    payload = (await request.json()) as PredictRequest;
  } catch {
    return NextResponse.json({ error: "Payload inválido" }, { status: 400 });
  }

  const { edad, ingresos, spendingScore, ahorros } = payload;

  if (
    !Number.isFinite(edad) ||
    !Number.isFinite(ingresos) ||
    !Number.isFinite(spendingScore) ||
    !Number.isFinite(ahorros)
  ) {
    return NextResponse.json(
      { error: "Valores numéricos obligatorios" },
      { status: 400 }
    );
  }

  // validações úteis (evita lixo)
  if (spendingScore < 1 || spendingScore > 100) {
    return NextResponse.json(
      { error: "spendingScore debe estar entre 1 y 100" },
      { status: 400 }
    );
  }
  if (edad < 0 || edad > 120 || ingresos < 0 || ahorros < 0) {
    return NextResponse.json(
      { error: "Valores fuera de rango" },
      { status: 400 }
    );
  }

  let raw: number[];
  try {
    raw = buildRawFeatureVector({ edad, ingresos, spendingScore, ahorros });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Erro em features" },
      { status: 400 }
    );
  }

  // A correção real: normaliza igual ao PyCaret
  let x: number[];
  try {
    x = zscore(raw, typedModel.scaler_mean, typedModel.scaler_scale);
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Erro no scaler" },
      { status: 500 }
    );
  }

  let bestIndex = 0;
  let bestDistance = Number.POSITIVE_INFINITY;
  let secondBestDistance = Number.POSITIVE_INFINITY;

  typedModel.centroids.forEach((centroid, index) => {
    const d = euclideanDistance(x, centroid);
    if (d < bestDistance) {
      secondBestDistance = bestDistance;
      bestDistance = d;
      bestIndex = index;
      return;
    }
    if (d < secondBestDistance) {
      secondBestDistance = d;
    }
  });

  if (!Number.isFinite(secondBestDistance)) {
    secondBestDistance = bestDistance;
  }

  const denom = bestDistance + secondBestDistance;
  const affinity = clamp(
    denom === 0 ? 100 : (1 - bestDistance / denom) * 100,
    0,
    100
  );

  return NextResponse.json({
    cluster_id: bestIndex,
    cluster_name: CANONICAL_CLUSTER_LABELS[bestIndex] ?? "Perfil",
    affinity,
    distances: {
      d1: bestDistance,
      d2: secondBestDistance,
    },
  });
}
