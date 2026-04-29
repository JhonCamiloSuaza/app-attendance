# Contrato API

Base local:

```text
http://localhost:4000
```

La app debe usar la URL configurada por el usuario. En clase normalmente sera la URL publica del tunel.

## Convenciones

- Formato: REST JSON.
- Autenticacion: no aplica en esta version.
- Errores:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "La solicitud no cumple el contrato esperado.",
    "details": [],
    "trace_id": "uuid"
  }
}
```

## Salud

### `GET /health`

Valida que el proceso API responde.

### `GET /ready`

Valida que la API puede consultar MongoDB.

## Catalogos

### `GET /api/institutions`

Lista instituciones activas.

### `GET /api/institutions/{institutionId}/units`

Lista fichas o materias de la institucion.

### `GET /api/units/{unitId}/people`

Lista aprendices o estudiantes inscritos en la ficha/materia.

## Sesiones

### `POST /api/sessions`

Crea sesion en estado `draft`.

Request:

```json
{
  "institutionId": "ObjectId",
  "unitId": "ObjectId",
  "qrTtlMinutes": 10
}
```

Errores relevantes:

- `INSTITUTION_NOT_FOUND`
- `UNIT_INSTITUTION_MISMATCH`
- `UNIT_EMPTY`

### `POST /api/sessions/{sessionId}/activate`

Activa la sesion y genera `qrToken`, `qrExpiresAt` y `attendanceUrl`.

### `POST /api/sessions/{sessionId}/close`

Cierra la sesion. Despues del cierre no se aceptan registros.

### `GET /api/sessions/{sessionId}`

Consulta estado, conteos y URL de asistencia si existe.

### `GET /api/sessions`

Historial basico. Query params opcionales:

- `institutionId`
- `unitId`
- `limit`

### `GET /api/sessions/{sessionId}/present`

Lista registros aceptados.

### `GET /api/sessions/{sessionId}/absent`

Calcula inscritos sin registro aceptado.

### `GET /api/sessions/{sessionId}/rejections`

Lista intentos rechazados, incluyendo duplicados.

## QR publico

### `GET /attendance/{token}`

Pagina HTML publica para registrar documento.

### `POST /public/attendance/{token}/register`

Request form o JSON:

```json
{
  "documento": "1001001001"
}
```

Validaciones:

- Sesion inexistente.
- Sesion no activa.
- Sesion cerrada.
- QR expirado.
- Documento no encontrado.
- Documento de otra ficha/materia.
- Documento duplicado.

