# API REST

Base URL en desarrollo: `http://localhost:3001`

Todas las rutas protegidas requieren cabecera:

```
Authorization: Bearer <token>
```

## Health

### `GET /health`

Sin autenticación.

**Respuesta 200:**

```json
{ "status": "ok" }
```

---

## Autenticación

### `POST /api/auth/register`

Crea un tenant nuevo y un usuario `admin`.

**Body:**

```json
{
  "email": "user@example.com",
  "password": "password123",
  "tenantName": "Mi Organización"
}
```

**Respuesta 201:**

```json
{
  "token": "<jwt>",
  "user": {
    "id": "00001A",
    "email": "user@example.com",
    "role": "admin",
    "tenantId": "uuid"
  },
  "tenant": {
    "id": "00001A",
    "name": "Mi Organización",
    "slug": "mi-organizacion"
  }
}
```

**Errores:** `409` email duplicado, `400` validación.

---

### `POST /api/auth/login`

**Body:**

```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Respuesta 200:** misma estructura que register.

**Errores:** `401` credenciales inválidas.

---

### `GET /api/auth/me`

Requiere JWT.

**Respuesta 200:**

```json
{
  "user": { "id": "...", "email": "...", "role": "admin", "tenantId": "..." },
  "tenant": { "id": "...", "name": "...", "slug": "..." }
}
```

---

## Opciones (paso 2)

### `GET /api/options/intervention`

Lista opciones globales (`tenant_id` NULL) y las del tenant actual.

**Respuesta 200:**

```json
{
  "options": [
    { "id": "uuid", "label": "Urgencia inmediata", "value": "urgent" }
  ]
}
```

---

## Envíos del formulario

### `POST /api/submissions`

Paso 1: crea envío en estado `in_progress`. Devuelve `id` (UUID, PK) y `referenceId` (código visible por tenant, ej. `00001A`).

Las rutas `/:id` usan el **UUID** interno, no el `referenceId`.

**Body:**

```json
{
  "nombre": "Juan",
  "apellidos": "García López",
  "lugar": "Madrid"
}
```

**Respuesta 201:**

```json
{
  "submission": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "referenceId": "00001A",
    "nombre": "Juan",
    "apellidos": "García López",
    "lugar": "Madrid",
    "status": "in_progress",
    "interventionOptionId": null,
    "userId": "uuid",
    "tenantId": "uuid",
    "createdAt": "...",
    "updatedAt": "..."
  }
}
```

---

### `PATCH /api/submissions/:id`

Paso 2 del formulario: asigna el tipo de intervención. El estado permanece `in_progress`.

**Body:**

```json
{
  "interventionOptionId": "uuid"
}
```

**Respuesta 200:** submission actualizada (sigue en `in_progress`).

**Errores:** `404` no encontrado en este tenant, `400` opción inválida o envío ya completado.

---

### `POST /api/submissions/:id/complete`

Marca el envío como `completed` (botón Completar en la lista).

**Respuesta 200:** submission con `status: "completed"`.

**Errores:** `404` no encontrado, `400` si ya estaba completado.

---

### `DELETE /api/submissions/:id`

Elimina el envío de la base de datos.

**Respuesta 204:** sin cuerpo.

**Errores:** `404` si no pertenece al tenant.

---

### `GET /api/submissions`

Lista los envíos del tenant del JWT.

**Query opcional:** `?q=texto` — filtra por `referenceId`, nombre o apellidos (búsqueda parcial, sin distinguir mayúsculas).

**Respuesta 200:**

```json
{
  "submissions": [ /* array de submissions */ ]
}
```

---

### `GET /api/submissions/:id`

Detalle de un envío si pertenece al tenant del JWT.

**Respuesta 200:** `{ "submission": { ... } }`

**Errores:** `404` si el id no existe en el tenant (incluso si existe en otro tenant).
