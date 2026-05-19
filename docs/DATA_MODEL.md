# Modelo de datos

## Diagrama ER

```mermaid
erDiagram
    tenants ||--o{ users : has
    tenants ||--o{ form_submissions : has
    tenants ||--o{ intervention_options : "optional"
    users ||--o{ form_submissions : creates
    intervention_options ||--o{ form_submissions : "selected in step 2"

    tenants {
        uuid id PK
        string name
        string slug UK
        datetime created_at
        datetime updated_at
    }

    users {
        uuid id PK
        string email UK
        string password_hash
        enum role
        uuid tenant_id FK
        datetime created_at
        datetime updated_at
    }

    form_submissions {
        uuid id PK
        string reference_id UK "per tenant, NNNNNL"
        string nombre
        string apellidos
        string lugar
        enum status
        uuid intervention_option_id FK
        uuid user_id FK
        uuid tenant_id FK
        datetime created_at
        datetime updated_at
    }

    intervention_options {
        uuid id PK
        string label
        string value
        uuid tenant_id FK "nullable = global"
        datetime created_at
    }
```

## Tablas

### `tenants`

Espacio aislado de datos. Cada registro de usuario crea un tenant nuevo en el flujo de registro.

| Columna | Tipo | Descripción |
|---------|------|-------------|
| `id` | UUID | Clave primaria |
| `name` | TEXT | Nombre visible de la organización |
| `slug` | TEXT | Identificador único URL-friendly |
| `created_at` | TIMESTAMP | Fecha de creación |
| `updated_at` | TIMESTAMP | Última actualización |

### `users`

Credenciales y pertenencia a un único tenant.

| Columna | Tipo | Descripción |
|---------|------|-------------|
| `id` | UUID | Clave primaria |
| `email` | TEXT | Email único global |
| `password_hash` | TEXT | Hash bcrypt (cost 12) |
| `role` | ENUM | `admin` o `member` |
| `tenant_id` | UUID | FK → `tenants.id` |

### `form_submissions`

Datos del formulario en dos pasos.

| Columna | Tipo | Descripción |
|---------|------|-------------|
| `id` | UUID | Clave primaria |
| `reference_id` | VARCHAR(6) | Código visible (`00001A`), único por tenant |
| `nombre`, `apellidos`, `lugar` | TEXT | Paso 1 |
| `status` | ENUM | `in_progress` (al crear) o `completed` (al pulsar Completar en la lista) |
| `intervention_option_id` | UUID | FK opcional; se rellena en el paso 2 |
| `user_id` | UUID | Usuario que creó el envío |
| `tenant_id` | UUID | Tenant propietario del dato |

### `intervention_options`

Catálogo de **tipos de intervención** para el paso 2 (p. ej. urgencia inmediata, asistencia en carretera, traslado médico). `tenant_id` NULL indica opciones globales sembradas por `prisma/seed.ts`.

## Fuente de verdad

El esquema Prisma está en [`apps/api/prisma/schema.prisma`](../apps/api/prisma/schema.prisma).
