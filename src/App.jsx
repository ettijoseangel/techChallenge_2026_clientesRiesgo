import { useState, useMemo } from "react";
import initialClients from "./data/clientes.json";
import { calculateChurnRisk } from "./utils/scoring";
import {
  generateRetentionPlan,
  buildFallbackPlan,
} from "./services/retentionAgent";
import KpiHeader from "./components/KpiHeader";
import ClientTable from "./components/ClientTable";
import RiskSimulator from "./components/RiskSimulator";
import ActionPlanCard from "./components/ActionPlanCard";
import { ShieldAlert } from "lucide-react";

export default function App() {
  const [clients, setClients] = useState(initialClients);
  const [selectedId, setSelectedId] = useState(initialClients[0].id);
  // Guarda solo los análisis generados manualmente con Gemini por cliente
  const [aiPlans, setAiPlans] = useState({});
  const [loading, setLoading] = useState(false);

  const enrichedClients = useMemo(
    () =>
      clients.map((client) => ({ client, risk: calculateChurnRisk(client) })),
    [clients],
  );

  const activeEntry =
    enrichedClients.find((item) => item.client.id === selectedId) ||
    enrichedClients[0];

  // Si existe un análisis manual de IA para este cliente, lo muestra; si no, usa el cálculo local en tiempo real
  const activePlan =
    aiPlans[selectedId] ||
    buildFallbackPlan(activeEntry.client, activeEntry.risk);

  const runAgent = async (targetClient, targetRisk) => {
    setLoading(true);
    const result = await generateRetentionPlan(targetClient, targetRisk, true);
    setAiPlans((prev) => ({ ...prev, [targetClient.id]: result }));
    setLoading(false);
  };

  const handleUpdateClient = (updated) => {
    setClients((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
    // Si modificas un slider, limpia el plan de IA previo para reflejar el nuevo cálculo local en vivo
    setAiPlans((prev) => {
      const copy = { ...prev };
      delete copy[updated.id];
      return copy;
    });
  };

  const handleResetClient = () => {
    const original = initialClients.find((c) => c.id === selectedId);
    if (original) {
      handleUpdateClient(original);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-indigo-600 text-white rounded-lg">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold leading-tight">
                Radar de Retención Logística
              </h1>
              <p className="text-xs text-slate-500">
                Detección temprana de riesgo de fuga y planes preventivos con IA
              </p>
            </div>
          </div>
          <span className="text-xs bg-slate-100 text-slate-600 px-3 py-1 rounded-full font-medium">
            Eje 2 · Clientes en Riesgo (Datos sintéticos)
          </span>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        <KpiHeader enrichedClients={enrichedClients} />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5">
            <ClientTable
              enrichedClients={enrichedClients}
              selectedId={selectedId}
              onSelect={setSelectedId}
            />
            <RiskSimulator
              client={activeEntry.client}
              onChangeClient={handleUpdateClient}
              onResetClient={handleResetClient}
            />
          </div>

          <div className="lg:col-span-7">
            <ActionPlanCard
              client={activeEntry.client}
              risk={activeEntry.risk}
              plan={activePlan}
              loading={loading}
              onAnalyze={() => runAgent(activeEntry.client, activeEntry.risk)}
            />
          </div>
        </div>

        <footer className="mt-8 pt-4 border-t border-slate-200 text-xs text-slate-500">
          Nota metodológica: El índice (0-100) combina reglas de negocio
          explícitas y auditables con un agente de IA que interpreta quejas
          cualitativas para definir acciones, responsables y plazos.
        </footer>
      </main>
    </div>
  );
}
