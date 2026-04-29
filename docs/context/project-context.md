# Contexto del Proyecto

## Objetivo

Construir una aplicacion movil funcional para toma de asistencia academica con QR temporal, usando Ionic React + Capacitor, API backend dockerizada y MongoDB local en Docker.

## Instituciones

### SENA

- Rol visual: Instructor.
- Unidad academica: Ficha.
- Persona inscrita: Aprendiz.
- Colores: parametrizados. Pendiente confirmar valores oficiales dentro del proyecto.

### CORHUILA / Universidad

- Rol visual: Docente.
- Unidad academica: Materia.
- Persona inscrita: Estudiante.
- Colores: parametrizados. Pendiente confirmar valores oficiales dentro del proyecto.

## Restricciones

- Sin autenticacion en esta version.
- Sin SQLite.
- Sin MongoDB Atlas.
- Sin backend embebido en la app.
- La app no contiene credenciales de base de datos.
- La app no se conecta directo a MongoDB.
- La URL del backend/tunel no queda quemada en la app.
- No usar mocks cuando existan seeds reales.

## Flujo operativo esperado

Durante clase:

1. PC encendido.
2. Docker activo.
3. MongoDB local activo.
4. Backend activo.
5. Tunel publico exponiendo el backend.
6. App instalada en celular consumiendo la URL publica.
7. QR apuntando al backend publico.

## Datos visibles base

- `documento`
- `nombre`
- `matricula`

Para SENA, `ficha` es agrupacion academica y no debe confundirse con `matricula`.

