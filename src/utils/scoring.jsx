export function calculateChurnRisk(client) {
  const {
    valor_anual_usd = 0,
    dias_vencimiento_contrato,
    puntualidad_anterior,
    puntualidad_actual,
    nps_anterior,
    nps_actual,
    quejas_abiertas,
    dias_queja_mas_antigua = 0,
    caida_volumen = 0,
  } = client;

  // 1. Sub-score Puntualidad / SLA (Peso: 25%)
  const caidaSla = Math.max(0, puntualidad_anterior - puntualidad_actual);
  const baseSla = Math.max(0, (98 - puntualidad_actual) * 8);
  const sSla = Math.min(100, Math.round(baseSla + caidaSla * 8));

  // 2. Sub-score Proximidad de Vencimiento (Peso: 25%)
  let sContrato = 10;
  if (dias_vencimiento_contrato <= 30) sContrato = 100;
  else if (dias_vencimiento_contrato <= 60) sContrato = 85;
  else if (dias_vencimiento_contrato <= 90) sContrato = 70;
  else if (dias_vencimiento_contrato <= 180) sContrato = 35;

  // 3. Sub-score Quejas Abiertas (Peso: 25%)
  let sQuejas = 0;
  if (quejas_abiertas === 1) sQuejas = 35;
  else if (quejas_abiertas === 2) sQuejas = 65;
  else if (quejas_abiertas >= 3) sQuejas = 90;
  if (quejas_abiertas > 0 && dias_queja_mas_antigua > 7) {
    sQuejas = Math.min(100, sQuejas + 10);
  }

  // 4. Sub-score Caída de NPS (Peso: 15%)
  const caidaNps = Math.max(0, nps_anterior - nps_actual);
  const baseNps = Math.max(0, (10 - nps_actual) * 10);
  const sNps = Math.min(100, Math.round(baseNps + caidaNps * 10));

  // 5. Sub-score Caída de Volumen Operativo (Peso: 10%)
  const sVolumen = Math.min(100, Math.round(caida_volumen * 4));

  // Puntaje ponderado (0 - 100)
  const scoreTotal = Number(
    (
      sSla * 0.25 +
      sContrato * 0.25 +
      sQuejas * 0.25 +
      sNps * 0.15 +
      sVolumen * 0.1
    ).toFixed(1),
  );

  let nivel = "Bajo";
  if (scoreTotal >= 75) nivel = "Crítico";
  else if (scoreTotal >= 55) nivel = "Alto";
  else if (scoreTotal >= 30) nivel = "Medio";

  const factores = [
    {
      nombre: "Puntualidad (SLA)",
      valor: sSla,
      aporte: Number((sSla * 0.25).toFixed(1)),
    },
    {
      nombre: "Vencimiento Contrato",
      valor: sContrato,
      aporte: Number((sContrato * 0.25).toFixed(1)),
    },
    {
      nombre: "Quejas Abiertas",
      valor: sQuejas,
      aporte: Number((sQuejas * 0.25).toFixed(1)),
    },
    {
      nombre: "Caída de NPS",
      valor: sNps,
      aporte: Number((sNps * 0.15).toFixed(1)),
    },
    {
      nombre: "Caída de Volumen",
      valor: sVolumen,
      aporte: Number((sVolumen * 0.1).toFixed(1)),
    },
  ].sort((a, b) => b.aporte - a.aporte);

  const ingresoEnRiesgo = Math.round((valor_anual_usd * scoreTotal) / 100);

  return {
    scoreTotal,
    nivel,
    ingresoEnRiesgo,
    factorDominante: factores[0],
    desglose: factores,
  };
}
