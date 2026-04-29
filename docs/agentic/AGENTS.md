# Guia Agentic del Repositorio

## Fronteras de trabajo

- Workspace activo autorizado: `C:\www\code-dev-projects\app-attendance`.
- Repositorio de referencia solo lectura: `C:\www\code-dev-projects\automatization-develop`.
- Todo codigo, documentacion, datos y configuracion del producto vive en este repositorio.

## Reglas de no invencion

- No inventar instituciones, campos ni flujos fuera de las entradas del proyecto.
- No inventar colores oficiales: dejarlos parametrizados si no hay fuente confirmada.
- No agregar autenticacion en esta fase.
- No crear persistencia local fuerte en la app.
- No conectar frontend a MongoDB.

## Separacion de responsabilidades

- `app`: experiencia movil, configuracion de URL, consumo de API, QR visual.
- `back`: reglas de negocio, validaciones, API, HTML publico del QR.
- `db`: seeds, indices, datos iniciales y documentacion de colecciones.
- `docs`: decisiones, contratos, plan y evidencias de validacion.

## Flujo incremental recomendado

1. Analizar contexto y restricciones.
2. Actualizar plan si cambia el alcance.
3. Implementar un modulo pequeno.
4. Ejecutar validacion local.
5. Registrar decision si cambia arquitectura o modelo de datos.
6. Continuar con el siguiente modulo.

## Checklist antes de cambios drasticos

- Confirmar que el cambio solo afecta `app-attendance`.
- Revisar si existe archivo previo que deba conservarse.
- Registrar decision en `docs/agentic/decision-log.md` o ADR si cambia arquitectura.
- Ejecutar build o validacion relacionada.

