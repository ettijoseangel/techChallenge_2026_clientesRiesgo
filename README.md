# Radar de Retención Logística — Eje 2: Clientes en Riesgo

> 👨🏻‍💻 Desarrollado por Zavaleta Ruíz José Ángel

Sistema web interactivo de arquitectura híbrida (motor determinista de *scoring* + agente de Inteligencia Artificial bajo demanda) diseñado para detectar señales tempranas de fuga en cuentas B2B logísticas, priorizar por impacto financiero y generar planes de contención accionables.

## 1. Problema que resuelve
En operaciones de transporte y logística B2B, la pérdida de cuentas suele detectarse demasiado tarde, cuando el deterioro operativo ya es irreversible o el cliente decidió no renovar. Este sistema cruza indicadores cuantitativos (puntualidad, vencimiento de contrato, quejas, NPS y volumen) con el detalle cualitativo de las incidencias para priorizar cuentas según el **Ingreso Anual en Riesgo** y actuar antes del cierre de renovación.

## 2. ¿Para quién es?
* **Key Account Managers (KAM) y Dirección Comercial:** Para focalizar esfuerzos en cuentas con alta exposición financiera y contratos próximos a vencer.
* **Gerencia de Operaciones y Servicio al Cliente:** Para identificar causas raíz (caídas de SLA y quejas abiertas) y ejecutar acciones correctivas con plazos definidos.

## 3. Cómo funciona (Arquitectura Híbrida)
La aplicación divide la responsabilidad en dos capas para garantizar trazabilidad matemática y evitar consumo innecesario de tokens:

1. **Capa 1 — Motor de Scoring Determinista (`src/utils/scoring.js` y respaldo en `src/services/retentionAgent.jsx`):**
   * Calcula un índice de riesgo auditado de **0 a 100** ponderando 5 señales: puntualidad/SLA (25%), proximidad de vencimiento de contrato (25%), quejas abiertas y antigüedad (25%), caída de NPS (15%) y caída de volumen operativo (10%).
   * Clasifica cada cuenta en **Bajo**, **Medio**, **Alto** o **Crítico**, calcula el dinero en riesgo (`valor_anual_usd * scoreTotal / 100`) y genera al instante un plan operativo base.
2. **Capa 2 — Agente de Retención con IA (`@google/genai` · `gemini-3.5-flash-lite`):**
   * Se ejecuta **bajo demanda** al presionar *"Analizar con IA"* para evitar llamadas en cascada al mover controles del simulador.
   * Utiliza salida JSON estructurada (`responseMimeType: "application/json"`) y caché de promesas en memoria para interpretar las quejas en texto libre, detectar la señal dominante, asignar acciones con responsable y plazo, señalar datos faltantes sugeridos y redactar un borrador de contacto ejecutivo (omitido automáticamente en cuentas de Riesgo Bajo).

### Stack Tecnológico
* **Frontend:** React 19, Vite, Tailwind CSS v4
* **Visualización e Iconografía:** Recharts, Lucide React
* **Inteligencia Artificial:** Google GenAI SDK (`@google/genai` con `gemini-3.5-flash-lite`)

## 4. Cómo probarla
1. Clona el repositorio e instala las dependencias:
   ```bash
   npm install
   ```

2. Crea un archivo `.env` en la raíz del proyecto basado en `.env.example` y agrega tu clave de **Google AI Studio**:
    ```
    VITE_GEMINI_API_KEY=tu_api_key_aqui
    ```
Nota** Si se omite la clave o falla la red, la aplicación opera completamente mediante el motor determinista local.

3. Inicia el servidor de desarrollo:
    ```
    npm run dev
    ```

4. Flujo de prueba sugerido:
    * Revisa los KPIs globales y filtra la cartera por nivel de riesgo.
    * Selecciona Manufacturas del Bajío S.A. (caso base del reto) y haz clic en "Analizar con IA" para observar el diagnóstico enriquecido.
    * Usa el Simulador What-If para modificar métricas o agregar una queja nueva en vivo y vuelve a ejecutar el análisis con IA.

### Vista previa de la aplicación

### Panel general y priorización por ingreso en riesgo
![Panel General y KPIs](./docs/screenshots/screenshot_1.png)

### Motor de Scoring Determinista
![Motor de Scoring](./docs/screenshots/screenshot_2.png)

### Diagnóstico con Agente IA y plan preventivo accionable
![Diagnóstico con IA](./docs/screenshots/screenshot_3.png)
## 5. Impacto esperado

* **Reducción drástica en tiempos de reacción operativa:** Permite pasar de revisiones mensuales reactivas a alertas tempranas con planes de contención ejecutables en **24 a 48 horas** para cuentas en nivel Crítico o Alto.
* **Priorización enfocada en protección de ingresos:** Al ordenar la cartera por **Ingreso Anual en Riesgo** (`valor_anual_usd × puntaje / 100`) y no solo por número de quejas, los equipos comerciales protegen primero los contratos de mayor impacto financiero antes de su ventana de renovación.
* **Alineación entre áreas sin ambigüedad:** Elimina recomendaciones genéricas al asignar un único responsable por acción (`Gerente de Operaciones`, `KAM`, `Soporte y Facturación` o `Dirección Comercial`), un plazo numérico en días y un entregable verificable.
* **Eficiencia de costos y disponibilidad operativa:** La arquitectura bajo demanda garantiza **cero consumo de tokens** durante la exploración de cartera y simulación *What-If*, reservando la inferencia de Gemini 3.5 Flash-Lite únicamente para los escenarios que el usuario decide auditar, con respaldo local inmediato en caso de interrupciones de red.

## 6. Limitaciones actuales

* **Pesos de riesgo heurísticos (no entrenados con historial real):** Las ponderaciones del motor de *scoring* (25% puntualidad, 25% vencimiento, 25% quejas, 15% NPS, 10% volumen) son reglas de negocio explícitas calibradas para el reto; en un entorno productivo deberían recalibrarse mediante modelos estadísticos o de *machine learning* entrenados con datos históricos reales de cancelación (*churn*).
* **Datos sintéticos sin integración en vivo a ERP/CRM:** La cartera actual (`src/data/clientes.json`) utiliza registros simulados. Para operar en producción se requeriría conectar mediante APIs o *webhooks* los sistemas de telemetría/TMS (puntualidad real), CRM (fechas de contrato) y mesas de ayuda (tickets abiertos).
* **Persistencia efímera en memoria:** Tanto las modificaciones realizadas en el *Simulador What-If* como la caché de diagnósticos de IA viven en el estado del navegador y se reinician al recargar la página; una versión productiva incorporaría almacenamiento en base de datos para guardar historial de auditorías y seguimiento de acuerdos.
* **Exposición de clave API en cliente:** Al tratarse de un prototipo *frontend-only* desplegado en cliente, la llave `VITE_GEMINI_API_KEY` viaja en las peticiones del navegador; antes de pasar a producción se debe mover la llamada al SDK de Google a un *backend* o función *serverless* que actúe como *proxy* seguro.


## 7. Arquitectura del Proyecto

```
proyecto/
├── README.md                 # Entregable obligatorio (6 secciones)
├── BITACORA_IA.md            # Entregable obligatorio (3 prompts + correcciones)
├── .env.example              # Plantilla de variables de entorno (sin llaves reales)
└── src/
    ├── data/
    │   └── clientes.json     # Dataset sintético
    ├── utils/
    │   └── scoring.js        # Motor matemático determinista (0-100 pts)
    ├── services/
    │   └── retentionAgent.js # Conexión con el LLM + fallback estructurado
    └── components/
        ├── KpiHeader.jsx     # Resumen ejecutivo de cartera en riesgo
        ├── ClientTable.jsx   # Listado con semáforo y filtros
        ├── RiskSimulator.jsx # Formulario interactivo para probar casos en vivo
        └── ActionPlanCard.jsx# Diagnóstico de IA: señal principal, responsable y plazo
```
