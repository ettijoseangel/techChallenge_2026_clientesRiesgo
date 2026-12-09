export function calculateChurnRisk(client) {
  const {
    dias_vencimiento_contrato,
    puntualidad_anterior,
    puntualidad_actual,
    nps_anterior,
    nps_actual,
    quejas_abiertas,
    dias_queja_mas_antigua = 0,
  } = client;

  // 1. Sub-score Contrato (Peso: 30%)
  let sContrato = 10;
  if (dias_vencimiento_contrato <= 30) sContrato = 100;
  else if (dias_vencimiento_contrato <= 60) sContrato = 85;
  else if (dias_vencimiento_contrato <= 90) sContrato = 70;
  else if (dias_vencimiento_contrato <= 100) sContrato = 35;

  // 2. Sub-score Puntualidad / SLA (Peso: 30%)
  const caidaSla = Math.max(0, puntualidad_anterior - puntualidad_actual);
  const baseSla = Math.max(0, (90 - puntualidad_actual) * 8);
  const sSla = Math.min(100, Math.round(baseSla + caidaSla * 8));

  // 3. Sub-score Quejas abiertas (Peso: 25%)
  let sQuejas = 0;
  if (quejas_abiertas === 1) sQuejas = 35;
  else if (quejas_abiertas === 2) sQuejas = 65;
  else if (quejas_abiertas >= 3) sQuejas = 90;

  if (quejas_abiertas > 0 && dias_queja_mas_antigua > 7) {
    sQuejas = Math.min(100, sQuejas + 10);
  }

  // 4. Sub-score NPS (Peso: 15%)
  const caidaNps = Math.max(0, nps_anterior - nps_actual);
  const baseNps = Math.max(0, (10 - nps_actual) * 10);
  const sNps = Math.min(100, Math.round(baseNps + caidaNps * 10));

  // Calculo ponderado final
  const scoreTotal = Number(
    (sContrato * 0.3 + sSla * 0.3 + sQuejas * 0.25 + sNps * 0.15).toFixed(1),
  );

  // Clasificacion por umbral
  let nivel = "Bajo";
  if (scoreTotal >= 75) nivel = "Crítico";
  else if (scoreTotal >= 55) nivel = "Alto";
  else if (scoreTotal >= 30) nivel = "Medio";

  // Identificar factor numerico
  const factores = [
    {
      nombre: "Deterioro de Puntualidad (SLA)",
      valor: sSla,
      aporte: Number((sSla * 0.3).toFixed(1)),
    },
    {
      nombre: "Proximidad de Vencimiento",
      valor: sContrato,
      aporte: Number((sContrato * 0.3).toFixed(1)),
    },
    {
      nombre: "Quejas Abiertas y Antigüedad",
      valor: sQuejas,
      aporte: Number((sQuejas * 0.25).toFixed(1)),
    },
    {
      nombre: "Caída en NPS",
      valor: sNps,
      aporte: Number((sNps * 0.15).toFixed(1)),
    },
  ].sort((a, b) => b.aporte - a.aporte);

  return {
    scoreTotal,
    nivel,
    factorDominante: factores[0],
    desglose: factores,
  };
  
}
