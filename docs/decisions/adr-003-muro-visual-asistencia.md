# ADR 003: Muro Visual de Asistencia en Tiempo Real

- Fecha: 2026-04-29
- Estado: Propuesto

## Contexto

La pantalla de resultados (`ResultsPage`) y la pantalla de sesión activa (`SessionPage`) actualmente muestran listas estáticas de personas. El docente debe presionar "actualizar" manualmente para ver si alguien nuevo registró asistencia. Esto interrumpe el flujo de la clase y no da retroalimentación visual inmediata.

Se necesita una experiencia que permita al docente proyectar la pantalla en el salón y que los estudiantes también vean en tiempo real quién ha marcado asistencia, generando motivación y transparencia.

## Decisión

Implementar un **Muro Visual de Asistencia** dentro de la `SessionPage` activa con las siguientes características:

### 1. Grilla de Tarjetas de Personas

- Cada persona inscrita en la ficha/materia aparece como una tarjeta en la pantalla.
- Estado inicial: tarjeta en gris suave ("pendiente").
- Al registrar asistencia aceptada: la tarjeta se ilumina en verde con animación de entrada y muestra un check.
- Al detectar un rechazo (duplicado, documento incorrecto): la tarjeta parpadea brevemente en rojo.

### 2. Auto-refresh Automático

- La pantalla consulta el backend cada 10 segundos de forma automática mientras la sesión esté activa.
- No requiere intervención del docente.
- Al expirar o cerrarse la sesión, el auto-refresh se detiene.

### 3. Feed de Últimos Eventos

- Sección inferior con los últimos 5 registros recientes (aceptados y rechazados).
- Cada evento muestra: nombre, documento, estado y hora.
- Los eventos nuevos entran con animación deslizante desde abajo.

### 4. Contador de Tiempo del QR

- Barra de progreso visual que indica el tiempo restante del QR.
- Al quedar menos de 2 minutos, la barra cambia a color de alerta (naranja/rojo).
- Al expirar: aparece botón prominente "Renovar QR" en lugar del cronómetro.

## Alcance técnico

- Cambios solo en `app/` (frontend).
- No requiere nuevos endpoints en el backend. Usa los existentes:
  - `GET /api/sessions/{sessionId}` — para estado y conteos.
  - `GET /api/sessions/{sessionId}/present` — para lista de presentes.
  - `GET /api/sessions/{sessionId}/rejections` — para rechazos recientes.
- El auto-refresh usa `setInterval` con limpieza en `useEffect` cleanup.

## Alternativas evaluadas

| Alternativa | Pros | Contras | Razón de descarte |
|---|---|---|---|
| WebSockets (push del backend) | Tiempo real verdadero | Requiere cambios en backend e infraestructura | Complejidad desproporcionada para esta versión |
| Polling cada 3 segundos | Más inmediato | Mayor carga en API y MongoDB | Innecesario para el flujo de clase |
| Solo lista estática con botón refresh | Simple | Interrumpe la clase, sin experiencia visual | No cumple el objetivo |

## Consecuencias

- La pantalla de sesión activa se convierte en el panel principal de la clase.
- El docente puede proyectarla sin necesidad de interacción.
- Los estudiantes reciben retroalimentación visual de su registro.
- El polling cada 10 segundos es despreciable para el volumen de datos esperado (máx. ~50 personas por ficha).
- Se añaden animaciones CSS que no afectan el rendimiento en dispositivos de gama media.
