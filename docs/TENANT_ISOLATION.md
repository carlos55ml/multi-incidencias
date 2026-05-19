# Aislamiento multi-tenant

## Estrategia

**Base de datos compartida con discriminación por fila (`tenant_id`).**

Cada tabla de negocio relevante incluye `tenant_id`. El tenant activo **nunca** se toma del body ni de query params del cliente; siempre del JWT firmado en el servidor.

## Capas de protección

### 1. JWT (aplicación)

Al registrarse o iniciar sesión, el token incluye:

- `sub`: ID del usuario
- `tenantId`: ID del tenant
- `role`: `admin` | `member`
- `email`

El middleware `authenticate` verifica la firma y asigna `req.tenantId` desde el payload.

### 2. Consultas en la API (aplicación)

Todos los servicios de envíos usan `withTenantContext(tenantId, ...)` que:

1. Abre una transacción Prisma.
2. Ejecuta `SELECT set_config('app.tenant_id', '<tenantId>', true)`.
3. Ejecuta las operaciones con `where: { tenantId }`.

Para `GET /api/submissions/:id`, si el registro existe en otro tenant, la consulta no devuelve filas y la API responde **404** (no 403), evitando filtrar por existencia.

### 3. Row Level Security (PostgreSQL)

La migración inicial [`20250518000000_init`](../apps/api/prisma/migrations/20250518000000_init/migration.sql) incluye RLS en `form_submissions`:

- RLS activado en `form_submissions` (no en `users`, para no bloquear login/registro global por email).
- Política que compara `tenant_id` con `current_setting('app.tenant_id', true)`.

Si la aplicación olvidara filtrar por tenant en una query dentro de una transacción con contexto RLS, PostgreSQL bloquearía el acceso a filas de otros tenants.

### 4. Validación de opciones del paso 2

Al completar un envío, la opción de intervención debe existir y ser global (`tenant_id IS NULL`) o pertenecer al mismo tenant.

## Flujo de registro

```
Usuario → POST /register
  → Crea Tenant
  → Crea User (admin, tenant_id = tenant.id)
  → JWT con tenantId
```

Cada organización registrada es un tenant independiente. No hay flujo de “unirse” a otro tenant en esta versión.

## Prueba manual de aislamiento

1. Registrar **Usuario A** con tenant "Empresa A".
2. Registrar **Usuario B** con tenant "Empresa B".
3. Con token de A, crear un envío y copiar su `id`.
4. Con token de B, llamar `GET /api/submissions/<id-de-A>`.
5. **Resultado esperado:** HTTP 404.

Ver también la sección de pruebas en el [README](../README.md).

## Qué no hace esta versión

- No permite que un usuario pertenezca a varios tenants.
- No expone `tenant_id` como campo editable en el API.
- No usa esquemas separados por tenant (overkill para el caso práctico).
