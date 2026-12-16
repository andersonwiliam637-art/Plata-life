# PLATA LIFE — finanzas personales + fitness

Aplicación web mobile-first para Guatemala, con interfaz en español y moneda base GTQ. PLATA LIFE combina control de dinero, cuentas, presupuestos, metas de ahorro y registro de actividad física.

## Arquitectura

- **Frontend y API:** Next.js 16 App Router + TypeScript + React 19.
- **Despliegue:** Vercel, conectado a este repositorio de GitHub.
- **Identidad y sesiones:** Neon Managed Auth (Better Auth), con email/contraseña, verificación OTP y Google OAuth.
- **Base de datos de aplicación:** Neon PostgreSQL mediante `@neondatabase/serverless`; `DATABASE_URL` solo existe en el servidor.
- **Identidad interna:** `app_users` enlaza `auth_provider='neon'` y el ID de Neon Auth con el UUID interno usado por las tablas de la aplicación.
- **Protección anti-bots:** Cloudflare Turnstile verifica registro e inicio de sesión del lado del servidor.

## Esquema Neon

El proyecto Neon de PLATA LIFE contiene 11 tablas: `app_users`, `financial_accounts`, `financial_transactions`, `transaction_categories`, `budgets`, `financial_goals`, `exercises`, `workout_routines`, `routine_exercises`, `workout_sessions` y `workout_session_exercises`.

**Advertencia de migraciones:** `neon/migrations/0001_plata_life.sql` es un esquema antiguo del starter y NO representa este esquema real de 11 tablas. No lo ejecutes sobre la base actual. Una instalación nueva necesita una migración inicial nueva, revisada y probada por separado.

## Funcionalidad implementada en el código

- Registro e inicio de sesión mediante Neon Managed Auth.
- Verificación de correo mediante OTP.
- Inicio de sesión social con Google (credenciales compartidas de desarrollo; para producción se deben configurar credenciales OAuth propias).
- Recuperación de contraseña mediante OTP de correo.
- Cierre de sesión y protección de rutas con sesión de Neon Auth.
- Registro de ingresos y gastos en cuentas propiedad de la persona autenticada.
- Resumen mensual de ingresos y gastos calculado por Neon sobre el ledger completo.
- Administración de cuentas: efectivo, banco, ahorro, crédito y otras. Archivar conserva el historial.
- Edición y eliminación de movimientos y sesiones con comprobación del propietario.
- Registro de sesiones de entrenamiento con duración, fecha y notas.
- Creación y gestión de presupuestos, metas financieras, rutinas y ejercicios.

Las cifras del landing son ilustrativas; el panel autenticado debe usar datos de la cuenta real.

## Configuración local

Requisitos: Node.js 20.9+ y npm.

1. Copia `.env.example` a `.env.local`.
2. Configura `NEON_AUTH_BASE_URL` con la URL Auth de la rama Neon que uses.
3. Genera `NEON_AUTH_COOKIE_SECRET` con un secreto aleatorio de al menos 32 caracteres.
4. Configura `DATABASE_URL` con la conexión pooled de Neon. Nunca la marques como `NEXT_PUBLIC_*`.
5. Configura las credenciales de Cloudflare Turnstile y permite el hostname local.
6. En `plata-ai/`, ejecuta `npm install`, `npm run dev` y visita `http://localhost:3000`.

## Endpoints principales

- `/api/auth/[...path]`: proxy de Neon Managed Auth.
- `/api/transactions`: GET/POST; `/api/transactions/[id]`: PATCH/DELETE.
- `/api/accounts`: GET/POST; `/api/accounts/[id]`: PATCH y archivado mediante DELETE.
- `/api/budgets` y `/api/budgets/[id]`: gestión de presupuestos.
- `/api/goals` y `/api/goals/[id]`: gestión de metas.
- `/api/workouts` y `/api/workouts/[id]`: sesiones de entrenamiento.
- `/api/routines`, `/api/routines/[id]` y sus rutas de ejercicios: gestión de rutinas.

Todas las rutas de datos verifican la sesión Neon Auth en el servidor, resuelven el usuario interno Neon y filtran por ese ID. No se confía en un `user_id` recibido del navegador. Las consultas se parametrizan mediante el cliente Neon.

## Seguridad y estado

El esquema Neon actual tiene RLS desactivado en las tablas de aplicación. La defensa actual depende de que `DATABASE_URL` solo se utilice en el servidor y de que cada ruta aplique siempre el filtro de propietario. Antes de producción se requieren pruebas multiusuario específicas para cada operación.

**No está certificado para producción todavía.** Faltan pruebas reproducibles de registro, OTP, login, Google OAuth, cierre de sesión, restablecimiento de contraseña, rutas de API, aislamiento de dos usuarios, persistencia, backup/restauración, límites de tasa, exportación/borrado de datos, monitorización, revisión legal y configuración de SMTP de producción.

Neon Auth puede usar envío compartido de códigos OTP para pruebas. Para producción comercial, completa la lista oficial de preparación y configura un proveedor SMTP propio. Las credenciales OAuth compartidas son solo para desarrollo; Google OAuth en producción requiere credenciales de la aplicación propietarias.

## IA

El asistente y la lectura inteligente de recibos son conceptos futuros. No hay un modelo IA conectado en esta versión. No se envían datos financieros personales a un modelo.