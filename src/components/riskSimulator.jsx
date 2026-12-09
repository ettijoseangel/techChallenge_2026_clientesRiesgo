import { useState } from "react";
import { Sliders, PlusCircle, RotateCcw } from "lucide-react";

export default function RiskSimulator({
  client,
  onChangeClient,
  onResetClient,
}) {
  const [nuevaQueja, setNuevaQueja] = useState("");

  const handleSlider = (field, value) => {
    onChangeClient({ ...client, [field]: Number(value) });
  };

  const handleAddQueja = (e) => {
    e.preventDefault();
    if (!nuevaQueja.trim()) return;
    onChangeClient({
      ...client,
      quejas_abiertas: client.quejas_abiertas + 1,
      detalle_quejas: [nuevaQueja.trim(), ...client.detalle_quejas],
    });
    setNuevaQueja("");
  };

  const sliders = [
    {
      key: "puntualidad_actual",
      label: "Puntualidad actual (%)",
      min: 75,
      max: 100,
      step: 0.5,
      ref: `antes ${client.puntualidad_anterior}%`,
    },
    {
      key: "nps_actual",
      label: "NPS actual (0-10)",
      min: 0,
      max: 10,
      step: 1,
      ref: `antes ${client.nps_anterior}`,
    },
    {
      key: "quejas_abiertas",
      label: "Quejas abiertas",
      min: 0,
      max: 8,
      step: 1,
    },
    {
      key: "dias_vencimiento_contrato",
      label: "Días al vencimiento",
      min: 10,
      max: 365,
      step: 5,
    },
    {
      key: "caida_volumen",
      label: "Caída de volumen (%)",
      min: 0,
      max: 25,
      step: 1,
    },
  ];

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm mt-4">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2 text-slate-800 font-semibold">
          <Sliders className="w-4 h-4 text-indigo-600" />
          <h2>Simulador What-If en Vivo</h2>
        </div>
        <button
          onClick={onResetClient}
          className="text-xs flex items-center gap-1 text-slate-500 hover:text-slate-800"
          title="Restaurar valores originales"
        >
          <RotateCcw className="w-3.5 h-3.5" /> Restaurar
        </button>
      </div>

      <div className="space-y-3">
        {sliders.map((s) => (
          <div key={s.key}>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-slate-600 font-medium">{s.label}</span>
              <span className="font-bold text-slate-900">
                {client[s.key] ?? 0}{" "}
                {s.ref && (
                  <span className="font-normal text-slate-400">({s.ref})</span>
                )}
              </span>
            </div>
            <input
              type="range"
              min={s.min}
              max={s.max}
              step={s.step}
              value={client[s.key] ?? 0}
              onChange={(e) => handleSlider(s.key, e.target.value)}
              className="w-full accent-indigo-600 cursor-pointer h-1.5 bg-slate-200 rounded-lg"
            />
          </div>
        ))}
      </div>

      <form
        onSubmit={handleAddQueja}
        className="mt-4 pt-3 border-t border-slate-100"
      >
        <label className="block text-xs font-medium text-slate-600 mb-1.5">
          Simular nueva queja operativa (alimenta a la IA):
        </label>
        <div className="flex gap-2">
          <input
            type="text"
            value={nuevaQueja}
            onChange={(e) => setNuevaQueja(e.target.value)}
            placeholder="Ej. Retraso de 3 hrs en descarga planta norte..."
            className="flex-1 text-xs border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:border-indigo-500"
          />
          <button
            type="submit"
            className="bg-slate-900 text-white text-xs font-medium px-3 py-2 rounded-lg hover:bg-slate-800 flex items-center gap-1"
          >
            <PlusCircle className="w-3.5 h-3.5" /> Agregar
          </button>
        </div>
      </form>
    </div>
  );
}
