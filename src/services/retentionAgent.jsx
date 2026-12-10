import { GoogleGenAI } from "@google/genai";

const SYSTEM_PROMPT = `Eres un Estratega Senior de Retención B2B en logística y transporte.
Analiza la ficha del cliente y su scoring precalculado. NO modifiques el puntaje.
Responde ÚNICAMENTE con un objeto JSON válido con esta estructura exacta (sin markdown ni texto extra):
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
  "datos_faltantes_sugeridos": ["Dato adicional útil"],
  "mensaje_ejecutivo_cliente": "Si el riesgo es Crítico, Alto o Medio: correo breve (máx. 80 palabras) para sesión de alineación. Si es Bajo: devuelve una cadena vacía."
}`;

// Caché en memoria para no gastar cuota al navegar entre clientes ya analizados
const planCache = new Map();

export async function generateRetentionPlan(
  client,
  riskAnalysis,
  forceRefresh = false,
) {
  const cacheKey = JSON.stringify({
    id: client.id,
    score: riskAnalysis.scoreTotal,
    q: client.detalle_quejas,
    d: client.dias_vencimiento_contrato,
  });

  // Si ya existe el resultado O hay una petición en curso con los mismos datos, la reutiliza
  if (!forceRefresh && planCache.has(cacheKey)) {
    return planCache.get(cacheKey);
  }

  const requestPromise = (async () => {
    try {
      const apiKey = import.meta.env.VITE_GEMINI_API_KEY?.trim();

      if (!apiKey) {
        return buildFallbackPlan(
          client,
          riskAnalysis,
          "Falta VITE_GEMINI_API_KEY en .env",
        );
      }

      const ai = new GoogleGenAI({ apiKey });
      const quejas = Array.isArray(client.detalle_quejas)
        ? client.detalle_quejas
        : [];

      const promptUsuario = `
FICHA DEL CLIENTE:
- Nombre: ${client.nombre} (${client.sector})
- Valor anual: $${(client.valor_anual_usd || 0).toLocaleString()} USD
- Vencimiento de contrato: ${client.dias_vencimiento_contrato} días
- Puntualidad (SLA): pasó de ${client.puntualidad_anterior}% a ${client.puntualidad_actual}%
- NPS: pasó de ${client.nps_anterior} a ${client.nps_actual}
- Caída de volumen: ${client.caida_volumen ?? 0}%
- Quejas abiertas (${client.quejas_abiertas}):
${quejas.length > 0 ? quejas.map((q, i) => `  ${i + 1}. ${q}`).join("\n") : "  Ninguna queja registrada"}

SCORING PRECALCULADO:
- Puntaje Total: ${riskAnalysis.scoreTotal}/100 (${riskAnalysis.nivel})
- Señal dominante: ${riskAnalysis.factorDominante?.nombre} (${riskAnalysis.factorDominante?.aporte} pts)
`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash-lite",
        contents: promptUsuario,
        config: {
          systemInstruction: SYSTEM_PROMPT,
          responseMimeType: "application/json",
          temperature: 0.25,
        },
      });

      const rawText = response.text;
      if (!rawText) throw new Error("Respuesta vacía del modelo");

      const cleanJson = rawText.replace(/```json|```/g, "").trim();
      const parsed = JSON.parse(cleanJson);

      return {
        nivel_riesgo: parsed.nivel_riesgo || riskAnalysis.nivel,
        senal_principal:
          parsed.senal_principal || riskAnalysis.factorDominante?.nombre,
        diagnostico_operativo:
          parsed.diagnostico_operativo || "Diagnóstico generado por IA.",
        acciones_preventivas: Array.isArray(parsed.acciones_preventivas)
          ? parsed.acciones_preventivas
          : [],
        datos_faltantes_sugeridos: Array.isArray(
          parsed.datos_faltantes_sugeridos,
        )
          ? parsed.datos_faltantes_sugeridos
          : [],
        mensaje_ejecutivo_cliente: parsed.mensaje_ejecutivo_cliente || "",
        _fuente: "Gemini 3.5 Flash-Lite (En vivo)",
      };
    } catch (error) {
      // Si falla, borramos la promesa de la caché para permitir reintentos
      planCache.delete(cacheKey);
      console.warn("Activando respaldo local:", error.message);
      return buildFallbackPlan(client, riskAnalysis, error.message);
    }
  })();

  planCache.set(cacheKey, requestPromise);
  return requestPromise;
}

export function buildFallbackPlan(client, riskAnalysis, motivo = "") {
  const esCritico = riskAnalysis.scoreTotal >= 75;
  const plazoBase = esCritico ? 2 : riskAnalysis.scoreTotal >= 55 ? 5 : 10;
  const quejas = Array.isArray(client.detalle_quejas)
    ? client.detalle_quejas
    : [];
  const mensajeEjecutivo =
    riskAnalysis.scoreTotal >= 55
      ? `Estimado equipo de ${client.nombre}, detectamos desviaciones recientes en nuestros indicadores operativos y queremos presentarles de inmediato las acciones correctivas implementadas antes de nuestra próxima revisión de contrato. ¿Tienen disponibilidad mañana a las 10:00 AM para una sesión ejecutiva de 20 minutos?`
      : riskAnalysis.scoreTotal >= 30
        ? `Hola equipo de ${client.nombre}, como parte de nuestro seguimiento preventivo previo a la renovación de contrato (${client.dias_vencimiento_contrato} días), nos gustaría agendar una breve llamada de 15 minutos esta semana para revisar sus indicadores y asegurar que toda la operación marche al 100%.`
        : "";

  return {
    nivel_riesgo: riskAnalysis.nivel,
    senal_principal: `${riskAnalysis.factorDominante?.nombre} (${riskAnalysis.factorDominante?.valor}/100 pts), con renovación a ${client.dias_vencimiento_contrato} días.`,
    diagnostico_operativo: `Deterioro operativo (${client.puntualidad_anterior}% → ${client.puntualidad_actual}% SLA) con ${client.quejas_abiertas} queja(s) abierta(s) y NPS en ${client.nps_actual}.`,
    acciones_preventivas: [
      {
        accion:
          quejas.length > 0
            ? `Auditoría de causa raíz sobre: "${quejas[0]}" y cierre de tickets pendientes.`
            : "Revisión preventiva de cumplimiento de ventanas de carga y entrega del trimestre.",
        responsable: "Gerente de Operaciones",
        plazo_dias: plazoBase,
        entregable: "Reporte de causa raíz y plan de ajuste firmado",
      },
      {
        accion: `Sesión ejecutiva de nivelación de servicio previa al vencimiento (${client.dias_vencimiento_contrato} días).`,
        responsable: "Key Account Manager (KAM)",
        plazo_dias: plazoBase + 2,
        entregable: "Minuta de acuerdos de nivel de servicio (SLA)",
      },
    ],
    datos_faltantes_sugeridos: [
      "Margen operativo actual de la cuenta y penalizaciones por retraso",
    ],
    mensaje_ejecutivo_cliente: mensajeEjecutivo,
    _fuente: motivo
      ? `Motor Local (${motivo.slice(0, 30)})`
      : "Motor Determinista (Instantáneo)",
  };
}
