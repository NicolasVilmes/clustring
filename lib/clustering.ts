export const CANONICAL_CLUSTER_LABELS: Record<number, string> = {
  0: "Conservadores de Altos Ingresos",
  1: "Consumidores Intensos",
  2: "Ahorradores Conservadores",
  3: "Altos Ingresos con Consumo Controlado",
};

export type RecommendationBadge = "Recomendado" | "Popular" | "Premium";

export type RecommendationItem = {
  id: string;
  title: string;
  description: string;
  badge?: RecommendationBadge;
  icon: "credit-card" | "zap" | "award" | "chart" | "shield" | "target" | "percent" | "bell" | "bag";
};

export const BASE_RECOMMENDATIONS_BY_CLUSTER: Record<number, RecommendationItem[]> = {
  0: [
    {
      id: "tarjeta-credito-premium",
      title: "Tarjeta de Crédito Premium",
      description: "Beneficios exclusivos, cashback y programas de viajes.",
      badge: "Premium",
      icon: "credit-card",
    },
    {
      id: "linea-credito-preaprobada",
      title: "Línea de Crédito Preaprobada",
      description:
        "Acceso rápido a liquidez para consumo y proyectos personales.",
      badge: "Recomendado",
      icon: "zap",
    },
    {
      id: "fidelizacion-vip",
      title: "Programa de Fidelización VIP",
      description:
        "Beneficios especiales, descuentos y experiencias premium.",
      badge: "Popular",
      icon: "award",
    },
  ],
  1: [
    {
      id: "cuenta-inversion-fondos",
      title: "Cuenta de Inversión / Fondos",
      description:
        "Optimización del capital mediante instrumentos financieros.",
      badge: "Recomendado",
      icon: "chart",
    },
    {
      id: "depositos-plazo-bonos",
      title: "Depósitos a Plazo y Bonos",
      description: "Ingresos estables con bajo nivel de riesgo.",
      badge: "Popular",
      icon: "shield",
    },
    {
      id: "gestion-patrimonial",
      title: "Gestión Patrimonial (Banca Privada)",
      description: "Asesoría personalizada para crecimiento de largo plazo.",
      badge: "Premium",
      icon: "target",
    },
  ],
  2: [
    {
      id: "tarjeta-promociones-cuotas",
      title: "Tarjeta con Promociones y Cuotas",
      description: "Beneficios inmediatos en compras frecuentes.",
      badge: "Recomendado",
      icon: "percent",
    },
    {
      id: "control-inteligente-gastos",
      title: "Control Inteligente de Gastos",
      description: "Alertas y seguimiento en tiempo real desde la app.",
      badge: "Popular",
      icon: "bell",
    },
    {
      id: "ofertas-comercios",
      title: "Ofertas con Comercios Asociados",
      description: "Descuentos exclusivos en retail y servicios.",
      icon: "bag",
    },
  ],
  3: [
    {
      id: "cuenta-basica-sin-comisiones",
      title: "Cuenta Básica sin Comisiones",
      description: "Operaciones simples y sin costos ocultos.",
      badge: "Recomendado",
      icon: "credit-card",
    },
    {
      id: "microahorro-automatico",
      title: "Microahorro Automático",
      description: "Ahorro progresivo mediante metas pequeñas.",
      badge: "Popular",
      icon: "chart",
    },
    {
      id: "educacion-financiera-digital",
      title: "Educación Financiera Digital",
      description: "Herramientas para mejorar hábitos financieros.",
      icon: "target",
    },
  ],
};

export const RECOMMENDATION_THRESHOLDS = {
  savingsHigh: 100000,
  incomePremium: 7000,
  lowSpendingScore: 40,
} as const;

export const OVERRIDE_RECOMMENDATIONS = {
  savingsHigh: {
    id: "optimizacion-liquidez-inversiones",
    title: "Optimización de liquidez / inversiones",
    description: "Money Market y bonos cortos para balancear retorno.",
    badge: "Premium",
    icon: "chart",
  },
  incomePremium: {
    id: "banca-premium-tarjeta-premium",
    title: "Banca Premium / Tarjeta Premium",
    description: "Beneficios exclusivos, asesoría y recompensas elevadas.",
    badge: "Premium",
    icon: "credit-card",
  },
} as const;
