import { DollarSign, AlertTriangle, CalendarClock } from "lucide-react";

export default function KpiHeader({ enrichedClients }) {
  const ingresoTotalRiesgo = enrichedClients.reduce(
    (acc, item) => acc + item.risk.ingresoEnRiesgo,
    0,
  );
  const clientesCriticosAltos = enrichedClients.filter(
    (item) => item.risk.nivel === "Crítico" || item.risk.nivel === "Alto",
  ).length;
  const renovacionesCriticas = enrichedClients.filter(
    (item) =>
      item.client.dias_vencimiento_contrato <= 90 && item.risk.nivel !== "Bajo",
  ).length;

  const formatMoney = (val) =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0,
    }).format(val);

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex items-start justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
            Ingreso Anual en Riesgo
          </p>
          <p className="text-3xl font-bold text-slate-900 mt-1">
            {formatMoney(ingresoTotalRiesgo)}
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Ponderado por probabilidad de fuga
          </p>
        </div>
        <div className="p-2.5 bg-rose-50 text-rose-600 rounded-lg">
          <DollarSign className="w-5 h-5" />
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex items-start justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
            Cuentas en Alerta Roja/Naranja
          </p>
          <p className="text-3xl font-bold text-slate-900 mt-1">
            {clientesCriticosAltos}{" "}
            <span className="text-base font-normal text-slate-400">
              / {enrichedClients.length}
            </span>
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Requieren intervención en ≤ 7 días
          </p>
        </div>
        <div className="p-2.5 bg-amber-50 text-amber-600 rounded-lg">
          <AlertTriangle className="w-5 h-5" />
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex items-start justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
            Renovaciones ≤ 90 Días en Riesgo
          </p>
          <p className="text-3xl font-bold text-slate-900 mt-1">
            {renovacionesCriticas}
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Ventana crítica de negociación
          </p>
        </div>
        <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-lg">
          <CalendarClock className="w-5 h-5" />
        </div>
      </div>
    </div>
  );
}
