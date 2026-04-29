# Decision Log

| Fecha | Decision | Razon | Impacto | Riesgo | Owner |
|---|---|---|---|---|---|
| 2026-04-29 | Usar `app/back/db/docs` como estructura raiz | Separa app movil, API, datos y gobierno operativo | Facilita ejecucion incremental | Baja complejidad inicial | Arquitectura |
| 2026-04-29 | Inicializar Git en `app-attendance` | El repo estaba vacio y sin trazabilidad | Permite controlar cambios desde el primer entregable | Ninguno relevante | Arquitectura |
| 2026-04-29 | Backend Node/TypeScript/Express/Mongoose | Ajuste directo para API REST y MongoDB local | Entrega rapida y mantenible | Requiere dependencias npm | Backend |
| 2026-04-29 | App Ionic React/Vite/Capacitor | Cumple tecnologia obligatoria y genera build movil/web | Permite probar en navegador y empaquetar con Capacitor | SDK nativo se configura despues | Frontend |

