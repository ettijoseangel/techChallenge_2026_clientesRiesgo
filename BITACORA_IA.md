# Bitácora de Uso de IA

Registro de las principales iteraciones de *prompting* y decisiones de arquitectura tomadas durante el desarrollo.

---

## Prompt 1: Separación de cálculo numérico y razonamiento cualitativo
* **Objetivo:** Obtener un índice de riesgo (0-100) auditable y un plan preventivo a partir de indicadores operativos y quejas abiertas.
* **Prompt inicial:** *"Analiza los datos de este cliente (puntualidad 91%, NPS 6, 3 quejas, vence en 80 días), calcula su nivel de riesgo del 0 al 100 y dime qué hacer."*
* **Qué falló / Qué se corrigió:** El modelo arrojaba puntajes ligeramente distintos entre ejecuciones con los mismos datos, restando trazabilidad financiera. **Corrección:** Se dividió el sistema en dos capas: un motor determinista en JavaScript (`calculateChurnRisk`) que calcula el puntaje exacto y el ingreso expuesto, y el agente Gemini (`gemini-3.5-flash-lite`) encargado únicamente de interpretar las quejas en texto libre y estructurar las acciones.

---

## Prompt 2: Restricción de recomendaciones genéricas y salida JSON estricta
* **Objetivo:** Evitar respuestas narrativas vagas y obtener acciones con responsable, plazo y entregable listos para renderizar.
* **Prompt inicial:** *"Con base en este puntaje de riesgo y estas quejas, sugiere acciones preventivas para retener al cliente."*
* **Qué falló / Qué se corrigió:** El modelo devolvía párrafos largos con sugerencias genéricas como *"mejorar la comunicación"* o *"dar seguimiento"*. **Corrección:** Se configuró `responseMimeType: "application/json"` con un `SYSTEM_PROMPT` estricto que prohíbe recomendaciones genéricas, exige un único responsable de un catálogo cerrado (`Gerente de Operaciones`, `KAM`, `Soporte y Facturación`, `Dirección Comercial`), plazo numérico en días y entregable verificable.

---

## Prompt 3: Adecuación de tono comercial según nivel de riesgo y control de llamadas
* **Objetivo:** Evitar mensajes de crisis en cuentas sanas (Riesgo Bajo) y prevenir ráfagas de peticiones `429` al manipular el simulador.
* **Prompt inicial:** *"Genera un borrador de correo ejecutivo para solicitar una reunión de contención con el cliente."*
* **Qué falló / Qué se corrigió:** Cuando el cliente tenía Riesgo Bajo (`score < 30`) y cero quejas, el agente seguía redactando disculpas por desviaciones operativas inexistentes; además, disparar el agente en cada cambio de estado saturaba la cuota gratuita. **Corrección:** Se condicionó el `SYSTEM_PROMPT` y el motor local para omitir el correo de crisis en Riesgo Bajo, y se implementó una arquitectura bajo demanda (cálculo determinista instantáneo al mover *sliders* + caché de promesas en vuelo + ejecución explícita de IA mediante botón).