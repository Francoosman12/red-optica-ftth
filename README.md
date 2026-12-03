# RED ÓPTICA FTTH

Plataforma MERN con web pública, API de ventas y cobertura y panel privado. El frontend usa React, Vite, React Router, Tailwind CSS, TanStack Query, React Hook Form y Zod. El servidor usa Node, Express y MongoDB/Mongoose.

## Requisitos

- Node.js 20 o posterior
- npm
- MongoDB local o una instancia accesible

## Puesta en marcha

Desde la raíz, en PowerShell:

```powershell
Copy-Item .env.example server/.env
npm install
```

Editá `server/.env`. Como mínimo, configurá `MONGODB_URI`, un `JWT_SECRET` aleatorio y los datos de la cuenta inicial (`ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, con 12 caracteres o más). Después ejecutá:

```powershell
npm run seed
npm run seed:admin
npm run dev
```

La web queda en `http://localhost:5173`, la API en `http://localhost:4000` y el panel en `http://localhost:5173/admin`.

`npm run seed` carga los nueve planes de referencia del sitio actual. No sobrescribe registros existentes y los deja con `commercialVerified: false`. Confirmá precios, instalación y condiciones comerciales en el panel antes de marcarlos como verificados. El asistente solo informa precios de planes verificados.

## Comandos

- `npm run dev`: cliente y API en modo desarrollo.
- `npm run build`: build de producción del cliente.
- `npm start`: inicia la API.
- `npm run seed`: carga idempotente de planes iniciales.
- `npm run seed:admin`: crea el primer administrador sin guardar la contraseña en texto plano.

## Despliegue en Vercel

El proyecto despliega frontend y API juntos desde la raíz: `vercel.json` construye Vite y envía `/api/*` a una función serverless de Express. Configurá `MONGODB_URI` y `JWT_SECRET` en las variables de entorno de Vercel. Para inicializar datos y el usuario administrador, ejecutá `npm run seed` y `npm run seed:admin` una vez con las variables correspondientes (`ADMIN_NAME`, `ADMIN_EMAIL` y `ADMIN_PASSWORD`).

En el mismo dominio no hace falta definir `VITE_API_URL`; el frontend usa `/api` automáticamente. Si alojás la API en otro dominio, definí `VITE_API_URL` con la URL base terminada en `/api` y `CLIENT_ORIGIN` con el origen del frontend.

## Rutas de API

- `GET /api/health`
- `GET /api/plans?category=hogar|comercio`
- `POST /api/coverage/check` con `{ "lat": -26.82, "lng": -65.22 }`
- `POST /api/leads`
- `POST /api/installation-requests`
- `POST /api/assistant/chat`
- `POST /api/auth/login`, `GET /api/auth/me`, `POST /api/auth/logout`
- `/api/admin/*`: administración protegida por sesión HttpOnly y rol

## Administración

El panel permite editar planes, revisar solicitudes y leads, gestionar clientes y reclamos, administrar usuarios y dibujar/editar/eliminar polígonos GeoJSON de cobertura. Al marcar una solicitud como instalada se crea el registro de cliente asociado. Roles: `admin`, `comercial` y `soporte`.

## Configuración opcional

- `NOTIFICATION_WEBHOOK_URL` y `NOTIFICATION_WEBHOOK_TOKEN`: notificación del equipo al crear una solicitud.
- `AI_API_URL`, `AI_MODEL` y `AI_API_KEY`: endpoint compatible con la API de chat completions; se invoca solo cuando están configurados. Las claves se mantienen en el backend.
- `CLIENT_ORIGIN`: orígenes permitidos por CORS, separados por coma.
- `VITE_API_URL` en `client/.env`: base URL de la API del navegador.
- `CLOUDINARY_URL=cloudinary://API_KEY:API_SECRET@CLOUD_NAME`: credenciales Cloudinary en una sola variable de `server/.env`; la carga de imágenes aún no está conectada.

Sin proveedor de IA configurado, el chat usa respuestas breves y solo comparte datos comerciales verificados. La consulta compara la ubicación marcada con polígonos de MongoDB; el evento analítico guarda el estado y la zona, no las coordenadas ni el domicilio. Un resultado disponible no sustituye la confirmación técnica de instalación.

## Próximas etapas

Quedan para una siguiente iteración: portal de autogestión de clientes, historial de facturación/pagos, creación de tickets desde el portal, geocodificación/autocompletado, carga de imágenes Cloudinary y pruebas automatizadas. El modelo de clientes y tickets ya está preparado para esas vistas. No se implementan pagos online.
