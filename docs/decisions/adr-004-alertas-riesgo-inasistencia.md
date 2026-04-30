# ADR 004: Alertas de Riesgo por Inasistencia

- Fecha: 2026-04-29
- Estado: Propuesto

## Contexto

El sistema actualmente registra asistencia sesión a sesión, pero no cruza la información histórica para detectar patrones preocupantes. Un docente o instructor no tiene visibilidad inmediata de qué estudiantes o aprendices están acumulando ausencias que los pongan en riesgo académico.

En el contexto de SENA y CORHUILA existe una regla común: un estudiante que supera cierto porcentaje de inasistencia pierde la materia o la ficha. Si el docente no detecta esto a tiempo, no puede intervenir.

## Decisión

Implementar un módulo de **Alertas de Riesgo por Inasistencia** con las siguientes características:

### 1. Cálculo de Riesgo por Persona

Al consultar el historial de una ficha/materia, el backend calcula para cada persona:

```
porcentaje_ausencia = (sesiones_ausente / total_sesiones_registradas) * 100
```

Niveles de riesgo:

| Nivel | Condición | Color |
|---|---|---|
| `ok` | Ausencia < 20% | Verde |
| `warning` | Ausencia entre 20% y 35% | Naranja |
| `critical` | Ausencia > 35% | Rojo |

### 2. Nuevo endpoint en el backend

```
GET /api/units/{unitId}/risk-report
```

Respuesta:

```json
{
  "data": [
    {
      "person": { "id": "...", "nombre": "...", "documento": "..." },
      "totalSessions": 10,
      "presentCount": 6,
      "absentCount": 4,
      "absenceRate": 40,
      "riskLevel": "critical"
    }
  ]
}
```

### 3. Vista de Reporte en la App

- Nueva sección "Riesgo" accesible desde el Dashboard.
- Lista ordenada: primero los críticos, luego los en alerta, finalmente los OK.
- Badge de color por nivel de riesgo en cada tarjeta de persona.
- Indicador numérico: "4 de 10 sesiones ausente (40%)".

### 4. Alerta al Cerrar Sesión

- Al cerrar una sesión, si hay personas que subieron de nivel de riesgo en esa sesión, se muestra un toast/banner:
  > "⚠️ 2 estudiantes pasaron a nivel crítico de inasistencia."
- El docente puede ir directamente al reporte desde ahí.

## Alcance técnico

### Backend (`back/`)

- Nuevo método en `attendance.service.ts`: `getRiskReport(unitId)`.
- Nuevo endpoint en `catalog.routes.ts` o nuevo archivo `risk.routes.ts`.
- El cálculo usa las colecciones existentes:
  - `attendancesessions` — para contar total de sesiones cerradas de la unidad.
  - `attendancerecords` — para contar presencias aceptadas por persona.
  - `enrollments` — para saber quiénes están inscritos en la unidad.

### Frontend (`app/`)

- Nueva página `RiskReportPage.tsx`.
- Nuevo `ViewKey`: `"risk"`.
- Nuevo botón en el footer de navegación o en el Dashboard.
- Llamada al nuevo endpoint en `api.ts`.

## Umbrales configurables

Los umbrales (20% y 35%) deben ser configurables por institución en el documento de la colección `institutions` para respetar las reglas propias de SENA vs CORHUILA:

```json
"riskThresholds": {
  "warning": 20,
  "critical": 35
}
```

## Alternativas evaluadas

| Alternativa | Pros | Contras | Razón de descarte |
|---|---|---|---|
| Cálculo solo en frontend | Sin cambios en backend | Requiere descargar todos los registros históricos al cliente | Ineficiente y frágil |
| Notificaciones push (email/SMS) | Proactivo | Requiere infraestructura externa de mensajería | Fuera del alcance de esta versión |
| Umbral fijo hardcodeado | Simple | No respeta reglas de cada institución | No flexible |

## Consecuencias

- El docente tiene visibilidad preventiva sin salir de la app.
- El backend realiza el cálculo agregado, no el cliente.
- Los umbrales de riesgo son por institución, respetando las reglas de SENA y CORHUILA.
- No se requiere nueva colección en MongoDB. Usa datos ya existentes.
- Esta funcionalidad es aditiva: no modifica el flujo de asistencia existente.
