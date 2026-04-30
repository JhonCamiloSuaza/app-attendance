# Plan de Implementación — Fase 7: Mejoras de Experiencia y Análisis

## Contexto

Las fases 1 a 6 completaron el flujo base de asistencia con QR temporal. Esta fase agrega dos funcionalidades de alto impacto sin romper el sistema existente:

- **F7-A:** Muro Visual de Asistencia en Tiempo Real (ADR-003)
- **F7-B:** Alertas de Riesgo por Inasistencia (ADR-004)

---

## F7-A: Muro Visual de Asistencia

### Descripción

Convertir la `SessionPage` en un panel de control en vivo que el docente puede proyectar en el salón. Las tarjetas de los estudiantes se iluminan automáticamente cuando registran asistencia.

### Archivos a modificar (solo `app/`)

| Archivo | Cambio |
|---|---|
| `app/src/pages/SessionPage.tsx` | Agregar grilla de tarjetas, auto-refresh, countdown del QR y feed de eventos |
| `app/src/App.tsx` | Pasar lista de `people` y `present` a `SessionPage` |
| `app/src/theme/` | Añadir estilos para tarjetas animadas, barra de progreso y colores de estado |

### Lógica de auto-refresh

```
useEffect:
  si sesión activa:
    intervalo = setInterval(refreshResults, 2_000)  // Cambiado de 10s a 2s para feedback inmediato
  cleanup: clearInterval(intervalo)
```

### Estados visuales de cada tarjeta

| Estado | Color | Ícono | Animación |
|---|---|---|---|
| Pendiente | Gris suave | Persona | Ninguna |
| Presente | Verde | Check | Fade-in + scale |
| Rechazado | Rojo | X | Pulso breve |

### Countdown del QR

```
segundosRestantes = (qrExpiresAt - Date.now()) / 1000
porcentajeRestante = (segundosRestantes / (qrTtlMinutes * 60)) * 100
```

- Verde: > 50% del tiempo restante
- Naranja: entre 20% y 50%
- Rojo: < 20%
- Expirado: botón "Renovar QR" reemplaza la barra

### Criterio de completitud

- [x] Las tarjetas se actualizan solas sin intervención del docente.
- [x] El countdown muestra el tiempo restante en formato `MM:SS`.
- [x] La barra cambia de color según el tiempo restante.
- [x] El feed muestra los últimos 5 eventos con nombre y hora.
- [x] Al expirar el QR aparece el botón "Renovar QR".

---

## F7-B: Alertas de Riesgo por Inasistencia

### Descripción

Módulo de análisis histórico que detecta estudiantes o aprendices en riesgo académico por acumulación de ausencias. No modifica el flujo de asistencia existente.

### Archivos a modificar

#### Backend (`back/`)

| Archivo | Cambio |
|---|---|
| `back/src/services/attendance.service.ts` | Nuevo método `getRiskReport(unitId, thresholds)` |
| `back/src/routes/catalog.routes.ts` | Nuevo endpoint `GET /api/units/:unitId/risk-report` |
| `back/src/controllers/catalog.controller.ts` | Nuevo handler `getRiskReport` |
| `back/src/models/institution.model.ts` | Agregar campo `riskThresholds` al esquema |

#### Frontend (`app/`)

| Archivo | Cambio |
|---|---|
| `app/src/pages/RiskReportPage.tsx` | Nueva página con lista de personas por nivel de riesgo |
| `app/src/services/api.ts` | Nuevo método `riskReport(unitId)` |
| `app/src/types/domain.ts` | Nuevos tipos `RiskLevel` y `PersonRisk` |
| `app/src/App.tsx` | Nuevo ViewKey `"risk"`, nuevo estado `riskReport`, botón en footer |

#### Base de datos (`db/`)

| Archivo | Cambio |
|---|---|
| `db/scripts/initial-data.mongodb.js` | Agregar `riskThresholds` a las instituciones en el seed |

### Lógica del cálculo de riesgo (backend)

```
Para cada persona inscrita en la unidad:
  1. Contar sesiones cerradas de la unidad: totalSessions
  2. Contar registros aceptados de esa persona: presentCount
  3. absentCount = totalSessions - presentCount
  4. absenceRate = (absentCount / totalSessions) * 100
  5. riskLevel:
     - absenceRate < warning_threshold → "ok"
     - absenceRate < critical_threshold → "warning"
     - absenceRate >= critical_threshold → "critical"
```

### Umbrales por defecto en el seed

```json
"riskThresholds": {
  "warning": 20,
  "critical": 35
}
```

### Criterio de completitud

- [x] El endpoint retorna lista ordenada (critical → warning → ok).
- [x] La vista muestra badge de color por nivel de riesgo.
- [x] Al cerrar sesión, si hay personas que escalaron de riesgo, aparece una alerta.
- [x] Los umbrales se leen desde la institución, no están hardcodeados.
- [x] Si no hay sesiones registradas, el endpoint retorna lista con `totalSessions: 0`.
- [x] Botón de reset/limpieza de asistencia implementado en Dashboard.

---

## Orden de implementación sugerido

1. **F7-A primero** — Solo frontend, sin riesgo de romper el backend existente.
2. **F7-B backend** — Nuevo endpoint aditivo, no modifica los existentes.
3. **F7-B frontend** — Nueva página y tipos conectados al nuevo endpoint.
4. **F7-B seed** — Actualizar seed con `riskThresholds`.

## Impacto en el sistema existente

| Componente | ¿Se modifica? | ¿Riesgo de regresión? |
|---|---|---|
| Flujo de asistencia (QR, sesión) | No | Ninguno |
| Endpoints existentes | No | Ninguno |
| Colecciones MongoDB | Solo `institutions` (campo nuevo) | Bajo — campo opcional con default |
| app de asistencia | Sí — nuevas vistas y estado | Bajo — cambios aditivos |

## F7-C: Conectividad Universal (Túnel Cloudflare)

### Estado: Implementado

Se ha estandarizado el uso de `cloudflared` para exponer el servicio de forma estable:
- URL actual: `https://milwaukee-consult-leon-plains.trycloudflare.com`
- **Conectividad:** Funciona con cualquier proveedor de internet y con cualquier plan de datos móviles sin restricciones.
- Permite acceso desde datos móviles y cualquier red externa.
- Instrucciones actualizadas en `README.md`.

