import { useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import {
  Sparkles,
  UserCheck,
  Clock,
  FileCheck2,
  Copy,
  Check,
  AlertCircle,
  Database,
} from "lucide-react";

const LEVEL_COLORS = {
  Crítico: "#e11d48",
  Alto: "#ea580c",
  Medio: "#d97706",
  Bajo: "#059669",
};

export default function ActionPlanCard({
  client,
  risk,
  plan,
  loading,
  onAnalyze,
}) {
  const [copied, setCopied] = useState(false);
  const isAiActive = plan?._fuente?.includes("Gemini");

  const copyEmail = () => {
    if (!plan?.mensaje_ejecutivo_cliente) return;
    navigator.clipboard.writeText(plan.mensaje_ejecutivo_cliente);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-5">
      {/* Cabecera de cuenta y puntaje */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
            {client.id} · {client.sector}
          </span>
          <h2 className="text-xl font-bold text-slate-900 mt-0.5">
            {client.nombre}
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Contrato:{" "}
            <b>${(client.valor_anual_usd || 0).toLocaleString()} USD/año</b> ·
            Vence en <b>{client.dias_vencimiento_contrato} días</b>
          </p>
        </div>

        <div className="text-right">
          <div
            className="text-4xl font-extrabold leading-none"
            style={{ color: LEVEL_COLORS[risk.nivel] }}
          >
            {risk.scoreTotal}
            <span className="text-sm font-medium text-slate-400">/100</span>
          </div>
          <span className="inline-block mt-1 text-xs font-semibold text-slate-600">
            Riesgo {risk.nivel}
          </span>
        </div>
      </div>

      {/* Gráfica de aporte por factor */}
      <div>
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
          Aporte al Índice de Riesgo (Puntos ponderados)
        </h3>
        <div className="h-44 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={risk.desglose}
              layout="vertical"
              margin={{ left: 10, right: 20 }}
            >
              <XAxis type="number" domain={[0, 25]} hide />
              <YAxis
                type="category"
                dataKey="nombre"
                width={135}
                tick={{ fontSize: 12, fill: "#475569" }}
              />
              <Tooltip formatter={(val) => [`${val} pts`, "Aporte"]} />
              <Bar dataKey="aporte" radius={[0, 6, 6, 0]} barSize={16}>
                {risk.desglose.map((entry, idx) => (
                  <Cell
                    key={idx}
                    fill={idx === 0 ? LEVEL_COLORS[risk.nivel] : "#64748b"}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Quejas abiertas registradas */}
      {Array.isArray(client.detalle_quejas) &&
        client.detalle_quejas.length > 0 && (
          <div className="bg-slate-50 rounded-lg p-3 border border-slate-200/70">
            <p className="text-xs font-semibold text-slate-700 flex items-center gap-1.5 mb-2">
              <AlertCircle className="w-3.5 h-3.5 text-rose-500" />
              Señales cualitativas / Quejas abiertas ({client.quejas_abiertas})
            </p>
            <ul className="space-y-1 text-xs text-slate-600 list-disc pl-4">
              {client.detalle_quejas.map((q, i) => (
                <li key={i}>{q}</li>
              ))}
            </ul>
          </div>
        )}

      {/* Botón de ejecución de Agente IA */}
      <div className="flex items-center justify-between pt-1">
        <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
          <Sparkles className="w-4 h-4 text-indigo-600" />
          Plan Preventivo Recomendado
        </h3>
        <button
          type="button"
          onClick={onAnalyze}
          disabled={loading}
          className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-semibold px-3.5 py-2 rounded-lg transition cursor-pointer"
        >
          {loading
            ? "Analizando señales..."
            : isAiActive
              ? "Volver a analizar con IA"
              : "Analizar con IA"}
        </button>
      </div>

      {/* Resultado del Plan */}
      {plan && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <span
              className={`text-[11px] font-medium px-2.5 py-0.5 rounded-full border ${
                isAiActive
                  ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                  : "bg-slate-100 text-slate-600 border-slate-200"
              }`}
            >
              Motor: {plan._fuente || "Determinista Local"}
            </span>
          </div>

          <div className="bg-indigo-50/70 border-l-4 border-indigo-600 p-3.5 rounded-r-lg">
            <p className="text-xs font-bold text-indigo-950">
              Señal dominante detectada:
            </p>
            <p className="text-sm text-indigo-900 mt-0.5">
              {String(plan.senal_principal || "")}
            </p>
            <p className="text-xs text-slate-700 mt-2">
              {String(plan.diagnostico_operativo || "")}
            </p>
          </div>

          <div className="space-y-2.5">
            {plan.acciones_preventivas?.map((item, idx) => (
              <div
                key={idx}
                className="border border-slate-200 rounded-lg p-3 bg-white hover:border-slate-300 transition"
              >
                <p className="text-sm font-semibold text-slate-900">
                  {item.accion}
                </p>
                <div className="flex flex-wrap gap-3 mt-2 text-xs text-slate-600">
                  <span className="inline-flex items-center gap-1 bg-slate-100 px-2 py-0.5 rounded">
                    <UserCheck className="w-3.5 h-3.5 text-indigo-600" />
                    {item.responsable}
                  </span>
                  <span className="inline-flex items-center gap-1 bg-amber-50 text-amber-800 px-2 py-0.5 rounded font-medium">
                    <Clock className="w-3.5 h-3.5" />
                    Plazo: {item.plazo_dias} días
                  </span>
                  <span className="inline-flex items-center gap-1 text-slate-500">
                    <FileCheck2 className="w-3.5 h-3.5 text-emerald-600" />
                    {item.entregable}
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* Datos adicionales sugeridos para afinar el diagnóstico */}
          {Array.isArray(plan.datos_faltantes_sugeridos) &&
            plan.datos_faltantes_sugeridos.length > 0 && (
              <div className="bg-amber-50/60 border border-amber-200/80 rounded-lg p-3">
                <p className="text-xs font-semibold text-amber-900 flex items-center gap-1.5 mb-1">
                  <Database className="w-3.5 h-3.5 text-amber-600" />
                  Información adicional sugerida para afinar el diagnóstico
                </p>
                <ul className="space-y-0.5 text-xs text-amber-800 list-disc pl-4">
                  {plan.datos_faltantes_sugeridos.map((dato, i) => (
                    <li key={i}>{dato}</li>
                  ))}
                </ul>
              </div>
            )}

          {plan.mensaje_ejecutivo_cliente && (
            <div className="bg-slate-900 text-slate-100 rounded-lg p-3.5">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs font-semibold text-slate-300">
                  Borrador de contacto ejecutivo (KAM)
                </span>
                <button
                  type="button"
                  onClick={copyEmail}
                  className="text-xs flex items-center gap-1 text-indigo-300 hover:text-white cursor-pointer"
                >
                  {copied ? (
                    <Check className="w-3.5 h-3.5" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  {copied ? "Copiado" : "Copiar texto"}
                </button>
              </div>
              <p className="text-xs leading-relaxed text-slate-300 italic">
                "{plan.mensaje_ejecutivo_cliente}"
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
