# Guía de Conectividad Universal 🌐

Esta guía explica cómo activar el sistema para que funcione con **cualquier internet y cualquier plan de datos móviles**.

## Pasos para Iniciar

### 1. Iniciar el Sistema (Docker)
Asegúrate de que los contenedores estén corriendo. Si no lo están, ejecuta:
```powershell
docker compose up -d
```

### 2. Activar el Túnel de Cloudflare
Para que el QR sea visible desde cualquier lugar del mundo, ejecuta este comando en tu terminal:
```powershell
.\cloudflared.exe tunnel --url http://localhost:4000
```
*Mantén esta terminal abierta mientras dure la clase o la sesión de asistencia.*

### 3. Configurar la App
Copia la URL que aparece en la terminal (debería ser esta o una similar):
👉 **`https://milwaukee-consult-leon-plains.trycloudflare.com`**

1. Abre la aplicación de asistencia.
2. Ve al ícono de **Configuración** (la tuerca ⚙️ arriba a la derecha).
3. Pega la URL en el campo "URL Backend".
4. Presiona **VALIDAR CONEXIÓN**.

---

## ✅ ¡Listo para usar!
Con estos 3 pasos, tus estudiantes podrán escanear el QR usando sus **propios datos móviles o cualquier Wi-Fi externo** sin bloqueos.

> **Nota:** Si cierras la terminal de Cloudflare, la conexión se perderá. Recuerda mantenerla abierta durante el uso.
