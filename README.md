# Weddy

SaaS multi-tenant para agencias de organización de bodas. Por ahora el repositorio contiene la base del proyecto y el entorno de desarrollo: una API, un panel de administración y un health check que comprueba la conexión con MongoDB.

## Estructura

Monorepo gestionado con pnpm workspaces y Turborepo.

```text
apps/
├── admin/          # @weddy/admin: Vite, React, MUI, TanStack Router y TanStack Query
└── api/            # @weddy/api: Express y Mongoose
    └── src/
        ├── index.ts        # Conecta a MongoDB y arranca el servidor
        ├── app.ts          # Configuración de Express y rutas
        └── shared/
            ├── config.ts   # Variables de entorno validadas con Zod
            └── db.ts       # Conexión y ping a MongoDB
packages/
├── contracts/      # @weddy/contracts: schemas de Zod y tipos compartidos
├── eslint-config/  # @weddy/eslint-config: reglas de ESLint compartidas
└── tsconfig/       # @weddy/tsconfig: configuración de TypeScript compartida
docker/             # Dockerfiles y configuración de Nginx
docker-compose.yml
```

## Requisitos

- Node.js 24 (con [nvm](https://github.com/nvm-sh/nvm))
- pnpm 11, activado con Corepack
- Docker con Docker Compose

## Instalación

```bash
nvm install
corepack enable
pnpm install
cp .env.example .env
```

Corepack usa la versión de pnpm fijada en el campo `packageManager` de `package.json`. El archivo `.env` es local y no se sube a git.

| Variable      | Valor por defecto                 |
| ------------- | --------------------------------- |
| `MONGODB_URI` | `mongodb://localhost:27017/weddy` |
| `API_PORT`    | `4001`                            |

## Desarrollo diario

MongoDB corre en Docker. La API y el admin corren en tu máquina, con recarga automática.

```bash
nvm use
docker compose up -d
pnpm dev
```

- Admin: http://localhost:5173/admin/
- API: http://localhost:4001/api/health

En este modo, el proxy de Vite reenvía las peticiones de `/api` a la API.

Para apagar todo, detén `pnpm dev` con `Ctrl+C` y ejecuta `docker compose down`. Los datos de MongoDB se conservan en el volumen `weddy_mongo_data`.

## Entorno completo en Docker

El perfil `full` levanta MongoDB, la API, el admin y Nginx en contenedores. Detén antes `pnpm dev`, porque ambos modos usan los mismos puertos.

```bash
docker compose --profile full up --build
```

- Admin: http://localhost:4000/admin/
- API: http://localhost:4000/api/health

En este modo, Nginx (`docker/nginx.dev.conf`) define el enrutado: `/admin/` va al admin y `/api/` va a la API. Entra siempre por el puerto `4000`, ya que el proxy de Vite no funciona dentro del contenedor.

El código se copia al construir las imágenes, así que los cambios requieren volver a ejecutar el comando con `--build`. Para apagarlo, usa `docker compose --profile full down`.

## Health check

`GET /api/health` responde:

- `200` con `{ "ok": true, "mongo": "up" }` si MongoDB está disponible.
- `503` con `{ "ok": true, "mongo": "down" }` si MongoDB no responde.

Si MongoDB no estaba disponible al arrancar la API, levanta MongoDB y reinicia la API.

## Comandos

| Comando          | Descripción                          |
| ---------------- | ------------------------------------ |
| `pnpm dev`       | Arranca la API y el admin            |
| `pnpm build`     | Compila todos los paquetes           |
| `pnpm lint`      | Ejecuta ESLint                       |
| `pnpm typecheck` | Revisa los tipos de TypeScript       |
| `pnpm format`    | Formatea el repositorio con Prettier |

Para trabajar con un solo paquete, usa `--filter`:

```bash
pnpm --filter @weddy/api add <paquete>
pnpm --filter @weddy/admin add "@weddy/<paquete>@workspace:*"
```

Husky y lint-staged formatean con Prettier los archivos incluidos en cada commit.

## Convenciones

- La API y el admin importan `@weddy/contracts` desde `dist`. Turborepo lo compila al arrancar. Si editas un contrato mientras `pnpm dev` está corriendo, ejecuta `pnpm --filter @weddy/contracts build`.
- En `apps/api` y `packages/contracts`, los imports relativos llevan la extensión `.js` (por ejemplo, `./shared/db.js`).

## Arquitectura

- Una sola API en Express, organizada por módulos de dominio. Cada módulo seguirá el flujo ruta, validación con Zod, servicio y repositorio. Solo el repositorio accederá a Mongoose.
- La API y los frontends comparten los schemas de Zod de `@weddy/contracts`. Los tipos se infieren de esos schemas.
- Cuando exista autenticación, los datos de cada agencia se separarán por `orgId`. Ese valor se obtendrá de la membresía del usuario, verificada en el servidor.

## Próximos pasos

1. Autenticación con Auth0, solo para identidad.
2. Organizaciones, membresías y roles (`owner` y `planner`) en MongoDB.
3. Eventos.
4. Invitados.
5. Invitaciones por WhatsApp mediante enlaces `wa.me`.

Más adelante se sumarán un portal para clientes y una app para planners.
