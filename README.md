# Aplicación web multi-tenant con formulario en dos pasos

Caso práctico: React + Node.js + PostgreSQL con autenticación JWT, aislamiento multi-tenant y formulario wizard de dos pasos.

## Requisitos

- Node.js 20+
- Docker y Docker Compose
- npm 10+

## Inicio rápido

### 1. Clonar e instalar dependencias

```bash
cd multitenant-web-app
npm install
```

### 2. Configurar variables de entorno

```bash
cp .env.example apps/api/.env
```

Edita `apps/api/.env` si necesitas cambiar credenciales o secretos.

### 3. Levantar PostgreSQL

```bash
npm run db:up
```

Espera a que el contenedor esté healthy (`docker compose ps`).

### 4. Migraciones y seed

```bash
npm run db:setup
```

Si ya tenías una base de datos con migraciones antiguas, reinicia el volumen antes de volver a migrar:

```bash
docker compose down -v
npm run db:up
npm run db:setup
```

### 5. Arrancar en desarrollo

```bash
npm run dev
```

- **Frontend:** http://localhost:5173
- **API:** http://localhost:3001

## Estructura del proyecto

```
apps/
  api/     # Express + Prisma + JWT
  web/     # React + Vite
packages/
  shared/  # Esquemas Zod y tipos compartidos
docs/
  DATA_MODEL.md
  API.md
  TENANT_ISOLATION.md
```

## Uso de la aplicación

1. **Registro:** crea una cuenta indicando nombre de organización (se crea un tenant).
2. **Formulario (paso 1):** nombre, apellidos, lugar.
3. **Formulario (paso 2):** selección del tipo de intervención.
4. **Envíos:** lista de registros visibles solo para tu tenant.

## Prueba de aislamiento multi-tenant

### Con la interfaz web

1. Registra usuario `a@test.com` con organización "Tenant A".
2. Cierra sesión. Registra `b@test.com` con "Tenant B".
3. Con A, crea un envío en el formulario.
4. Con B, ve a Envíos: no debe aparecer el envío de A.

### Con curl

```bash
# Registrar tenant A
curl -s -X POST http://localhost:3001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"a@test.com","password":"password123","tenantName":"Tenant A"}' \
  | jq -r '.token' > /tmp/token_a.txt

TOKEN_A=$(cat /tmp/token_a.txt)

# Crear envío en tenant A
SUB_ID=$(curl -s -X POST http://localhost:3001/api/submissions \
  -H "Authorization: Bearer $TOKEN_A" \
  -H "Content-Type: application/json" \
  -d '{"nombre":"Ana","apellidos":"Ruiz","lugar":"Madrid"}' \
  | jq -r '.submission.id')

# Registrar tenant B
curl -s -X POST http://localhost:3001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"b@test.com","password":"password123","tenantName":"Tenant B"}' \
  | jq -r '.token' > /tmp/token_b.txt

TOKEN_B=$(cat /tmp/token_b.txt)

# Tenant B intenta leer envío de A → debe devolver 404
curl -s -o /dev/null -w "%{http_code}" \
  -H "Authorization: Bearer $TOKEN_B" \
  "http://localhost:3001/api/submissions/$SUB_ID"
# Esperado: 404
```

## Scripts disponibles

| Script | Descripción |
|--------|-------------|
| `npm run dev` | API + frontend en paralelo |
| `npm run build` | Compila shared, api y web |
| `npm run db:up` | Inicia PostgreSQL en Docker |
| `npm run db:down` | Para PostgreSQL |
| `npm run db:setup` | Migraciones (deploy) + seed (producción o primera vez) |
| `npm run db:migrate` | Crea/aplica migraciones en desarrollo (`prisma migrate dev`) |
| `npm run db:migrate:deploy` | Aplica migraciones en producción |
| `npm run db:seed` | Inserta opciones de intervención |

## Documentación adicional

- [Modelo de datos](docs/DATA_MODEL.md)
- [Endpoints API](docs/API.md)
- [Aislamiento multi-tenant](docs/TENANT_ISOLATION.md)

## Seguridad

- Contraseñas con bcrypt (12 rounds).
- JWT firmado con `JWT_SECRET` (cambiar en producción).
- Rate limiting en rutas de auth.
- Helmet y CORS configurados.
- RLS en PostgreSQL como capa adicional.

## Limitaciones conocidas

- Un usuario pertenece a un solo tenant (creado en el registro).
- Token almacenado en `localStorage` (adecuado para demo; en producción valorar cookies httpOnly).
