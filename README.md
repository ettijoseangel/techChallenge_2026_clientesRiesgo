# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.


## Arquitectura del Proyecto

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
