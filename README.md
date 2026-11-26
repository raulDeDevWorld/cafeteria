# Grano Cafe

Experiencia web responsive para el menu publico y el club de fidelizacion de una cafeteria. Incluye interfaces demostrativas de cliente y caja, autenticacion Supabase y una migracion con perfiles, catalogo, recompensas, promociones, permisos RLS y movimientos transaccionales.

## Empezar

Requisitos: Node.js compatible con Next.js 16 y npm.

```bash
npm install
npm run dev
```

Abre http://localhost:3000. El menu, categorias, detalles de productos y navegacion funcionan con datos de demostracion. El portal `/acceso` incluye registro, inicio de sesion, confirmacion por correo, recuperacion y cambio de contrasena con Supabase Auth.

Las fotos del catalogo vienen de Unsplash durante la demostracion. Sustituyelas por imagenes propias en el bucket `cafe-images` para produccion.

## Configurar Supabase

1. Crea un proyecto Supabase y copia `.env.example` a `.env.local`.
2. Configura `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` y `NEXT_PUBLIC_SITE_URL`. Nunca uses una service role key en variables `NEXT_PUBLIC_*` ni en el navegador.
3. Aplica `supabase/migrations/202611260001_initial_schema.sql` con la CLI de Supabase (`supabase link` y `supabase db push`) o desde el SQL Editor.
4. En Authentication, activa email y anade `http://localhost:3000/auth/callback` y el dominio de produccion a las URLs permitidas.

La migracion crea las tablas, politicas RLS, el bucket publico de imagenes, catalogo de ejemplo y las RPC `add_stamps` y `redeem_reward`. Las RPC exigen una sesion de cajero/propietario e identificadores idempotentes UUID. El trigger de Auth crea cada perfil con rol `customer`; el usuario no puede elegir su nivel de acceso.

### Crear el primer propietario

1. Registra la cuenta desde `/acceso?vista=registro` y confirma el correo.
2. Copia el UUID desde **Authentication > Users**.
3. Desde el SQL Editor, ejecuta esto reemplazando el UUID. Hazlo desde una sesion administrativa de Supabase:

```sql
update public.profiles
set role = 'owner'
where id = 'UUID_DEL_USUARIO_VERIFICADO';
```

El cambio de rol no esta disponible mediante la API publica. No expongas credenciales de administrador en la aplicacion.

## Estado de la implementacion

El registro, inicio/cierre de sesion y recuperacion de contrasena usan Supabase Auth cuando se configura `.env.local`. La pantalla principal, el perfil, el contador de sellos y las operaciones de caja siguen siendo datos de demostracion en el navegador: no persisten en Supabase y no deben usarse para registrar compras reales. El cambio visual a caja no constituye un control de acceso. El esquema protege tablas y RPC; falta conectar la pantalla con esas consultas, completar vistas de gestion de clientes, movimientos, promociones y configuracion, y anadir el escaner QR con camara antes de operar el sistema.

## Comandos

```bash
npm run dev
npm run lint
npm run build
```
