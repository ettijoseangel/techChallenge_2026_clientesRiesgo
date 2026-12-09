const SYSTEM_PROMPT = `Eres un Estratega Senior de Retención B2B en logística y transporte.
Analiza la ficha del cliente y su scoring precalculado. NO modifiques el puntaje.
Responde ÚNICAMENTE con un JSON válido con esta estructura exacta:
{
  "nivel_riesgo": "Crítico | Alto | Medio | Bajo",
  "senal_principal": "Explicación de qué señal pesa más y por qué",
  "diagnostico_operativo": "Síntesis de 2 líneas cruzando métricas y quejas",
  "acciones_preventivas": [
    {
      "accion": "Acción operativa específica y verificable",
      "responsable": "Gerente de Operaciones | Key Account Manager (KAM) | Soporte y Facturación | Dirección Comercial",
      "plazo_dias": 2,
      "entregable": "Evidencia tangible"
    }
  ],
  "datos_faltantes_sugeridos": ["Dato adicional útil para afinar la decisión"],
  "mensaje_ejecutivo_cliente": "Correo breve (máx. 80 palabras) para solicitar reunión"
}`;

export async function generateRetentionPlan(client, riskAnalysis) {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY;

  // Si no hay API Key o falla la red
  if (!apiKey) {
    return buildFallbackPlan(client, riskAnalysis);
  }

  try {
    const promptUsuario = `
        Cliente: ${client.nombre} (${client.sector})
        Contrato vence en: ${client.dias_vencimiento_contrato} días
        Puntualidad: pasó de ${client.puntualidad_anterior}% a ${client.puntualidad_actual}%
        NPS: pasó de ${client.nps_anterior} a ${client.nps_actual}
        Quejas abiertas (${client.quejas_abiertas}): ${client.detalle_quejas.join(" | ") || "Ninguna"}

        Resultados del Motor de Scoring:
        - Puntaje Total: ${riskAnalysis.scoreTotal}/100 (${riskAnalysis.nivel})
        - Señal de mayor peso numérico: ${riskAnalysis.factorDominante.nombre} (${riskAnalysis.factorDominante.valor}/100)
    `;

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          system_instruction: { parts: [{ text: SYSTEM_PROMPT }] },
          contents: [{ parts: [{ text: promptUsuario }] }],
          generationConfig: {
            responseMimeType: "application/json",
            temperature: 0.2,
          },
        }),
      },
    );

    if (!response.ok) throw new Error("Error en API de IA");
    const data = await response.json();
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
    return JSON.parse(text);
  } catch (error) {
    console.warn("Usando plan de contingencia", error);
    return buildFallbackPlan(client, riskAnalysis);
  }
}

function buildFallbackPlan(client, riskAnalysis) {
  const esCritico = riskAnalysis.scoreTotal >= 75;
  const plazoBase = esCritico ? 2 : riskAnalysis.scoreTotal >= 55 ? 5 : 10;

  return {
    nivel_riesgo: riskAnalysis.nivel,
    senal_principal: `${riskAnalysis.factorDominante.nombre} (${riskAnalysis.factorDominante.valor}/100 pts), agravado por ventana de renovación a ${client.dias_vencimiento_contrato} días.`,
    diagnostico_operativo: `La cuenta presenta un deterioro operativo (${client.puntualidad_anterior}% → ${client.puntualidad_actual}% SLA) acompañado de ${client.quejas_abiertas} queja(s) abierta(s) y caída de NPS a ${client.nps_actual}.`,
    acciones_preventivas: [
      {
        accion:
          client.quejas_abiertas > 0
            ? `Auditoría de causa raíz sobre: "${client.detalle_quejas[0]}" y cierre de tickets pendientes.`
            : "Revisión preventiva de cumplimiento de ventanas de carga y entrega del último trimestre.",
        responsable: "Gerente de Operaciones",
        plazo_dias: plazoBase,
        entregable: "Reporte de causa raíz y plan de ajuste de ruta firmado",
      },
      {
        accion: `Sesión ejecutiva de nivelación de servicio previa al cierre de ventana de renovación (${client.dias_vencimiento_contrato} días).`,
        responsable: "Key Account Manager (KAM)",
        plazo_dias: plazoBase + 2,
        entregable:
          "Minuta de acuerdos de nivel de servicio (SLA) con el cliente",
      },
    ],
    datos_faltantes_sugeridos: [
      "Margen operativo actual de la cuenta y monto de penalizaciones aplicadas por retraso",
      "Historial de interacción de los últimos 30 días con el tomador de decisiones",
    ],
    mensaje_ejecutivo_cliente: `Estimado equipo de ${client.nombre}, detectamos desviaciones recientes en nuestros indicadores de puntualidad y queremos presentarles de inmediato las acciones correctivas implementadas en operación antes de nuestra próxima revisión de contrato. ¿Tienen disponibilidad mañana a las 10:00 AM para una sesión ejecutiva de 20 minutos?`,
  };
}
