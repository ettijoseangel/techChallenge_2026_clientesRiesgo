import { useState } from "react";

const BADGE_STYLES = {
  Crítico: "bg-rose-100 text-rose-800 border-rose-200",
  Alto: "bg-orange-100 text-orange-800 border-orange-200",
  Medio: "bg-amber-100 text-amber-800 border-amber-200",
  Bajo: "bg-emerald-100 text-emerald-800 border-emerald-200",
};

export default function ClientTable({ enrichedClients, selectedId, onSelect }) {
  const [filter, setFilter] = useState("Todos");

  const sorted = [...enrichedClients]
    .sort((a, b) => b.risk.ingresoEnRiesgo - a.risk.ingresoEnRiesgo)
    .filter((item) => (filter === "Todos" ? true : item.risk.nivel === filter));

  return (
    <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
      <div className="p-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-semibold text-slate-800">
          Cartera por Impacto Financiero
        </h2>
        <div className="flex gap-1 text-xs">
          {["Todos", "Crítico", "Alto", "Medio", "Bajo"].map((lvl) => (
            <button
              key={lvl}
              onClick={() => setFilter(lvl)}
              className={`px-2.5 py-1 rounded-md font-medium transition ${
                filter === lvl
                  ? "bg-slate-900 text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {lvl}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-slate-500 text-xs uppercase">
            <tr>
              <th className="py-2.5 px-4">Cliente</th>
              <th className="py-2.5 px-3">En Riesgo</th>
              <th className="py-2.5 px-3">Score</th>
              <th className="py-2.5 px-4 text-right">Vence</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {sorted.map(({ client, risk }) => {
              const isSelected = client.id === selectedId;
              return (
                <tr
                  key={client.id}
                  onClick={() => onSelect(client.id)}
                  className={`cursor-pointer transition ${
                    isSelected ? "bg-indigo-50/70" : "hover:bg-slate-50"
                  }`}
                >
                  <td className="py-3 px-4">
                    <p className="font-medium text-slate-900">
                      {client.nombre}
                    </p>
                    <p className="text-xs text-slate-500">{client.sector}</p>
                  </td>
                  <td className="py-3 px-3 font-semibold text-slate-700">
                    ${(risk.ingresoEnRiesgo / 1000).toFixed(0)}k
                  </td>
                  <td className="py-3 px-3">
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                        BADGE_STYLES[risk.nivel]
                      }`}
                    >
                      {risk.scoreTotal} · {risk.nivel}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right text-slate-600 whitespace-nowrap">
                    {client.dias_vencimiento_contrato} d
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
