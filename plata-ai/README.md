# PLATA LIFE — finanzas personales + bienestar físico

Aplicación mobile-first para Guatemala, con interfaz en español y moneda base GTQ. PLATA LIFE combina control de dinero, presupuestos, metas, recordatorios, informes y registro de bienestar físico.

## Arquitectura

- **Frontend y API:** Next.js 16 App Router + TypeScript + React 19.
- **Despliegue:** Vercel.
- **Identidad:** Neon Managed Auth (Better Auth), email/contraseña, verificación OTP y Google OAuth.
- **Base de datos:** Neon PostgreSQL mediante @neondatabase/serverless; DATABASE_URL solo en servidor.
- **Anti-bots:** Cloudflare Turnstile en registro e inicio de sesión.

## Esquema Neon

El esquema de aplicación tiene 12 tablas: app_users, financial_accounts, financial_transactions, transaction_categories, budgets, financial_goals, exercises, workout_routines, routine_exercises, workout_sessions, workout_session_exercises y recurring_payments. Neon Auth mantiene sus propias tablas en el esquema neon_auth.

**Advertencia:** neon/migrations/0001_plata_life.sql es una migración antigua del starter; no representa el esquema existente y no debe ejecutarse sobre la base actual. La migración neon/migrations/0002_recurring_payments.sql and neon/migrations/0003_recurring_currency_width.sql crea la tabla de recordatorios y se probó únicamente en la rama aislada de Preview.

## Funcionalidad implementada en código

- Registro, login, OTP de correo, Google OAuth de desarrollo, cierre de sesión y recuperación de contraseña mediante Neon Auth.
- Cambio de contraseña desde Seguridad, con solicitud de revocación de otras sesiones.
- /api/routines/templates/import: copia una rutina guiada al espacio privado del usuario.
- /api/media/pexels/videos?query=...: búsqueda autenticada de demostraciones con Pexels.
- Registro, edición y eliminación de ingresos/gastos.
- Cuentas GTQ de efectivo, banco, ahorro, crédito y otras.
- Transferencias internas entre cuentas propias: un débito y un crédito vinculados. No envían dinero a bancos.
- Presupuestos y metas.
- Indicadores visuales de presupuesto en 70%, 90% y 100%.
- Recordatorios de pagos e ingresos recurrentes; al pulsar Registrar se crea el movimiento y se avanza la fecha. No hay cargos automáticos.
- Informes de 3, 6 y 12 meses: ingresos, gastos, flujo neto, tasa de ahorro y gastos por categoría.
- Exportación CSV compatible con Excel y opción de imprimir/guardar el informe como PDF.
- Registro de entrenamientos, rutinas personales y sesiones.
- Biblioteca de 8 rutinas guiadas para entrenar en casa: iniciación, cuerpo completo, piernas/glúteos, core, cardio de bajo impacto, fuerza con mancuernas, movilidad y plan semanal.
- Importación de programas guiados a la biblioteca privada del usuario, reutilizando workout_routines y routine_exercises; no requiere nuevas tablas.
- Demostraciones de ejercicios bajo demanda mediante la API de Pexels. Se muestra enlace a la fuente y al creador; los videos se reproducen desde el CDN del proveedor y no se redistribuyen como archivos independientes. Requiere PEXELS_API_KEY en Vercel Preview.

## Endpoints financieros adicionales

- /api/transfers y /api/transfers/[id]: transferencias internas propias.
- /api/recurring, /api/recurring/[id] y /api/recurring/[id]/pay: recordatorios y registro confirmado de pago/ingreso.
- /api/reports?months=3|6|12: agregados para informes.
- /api/transactions y /api/budgets: excluyen transferencias vinculadas de los cálculos de ingresos/gastos y presupuesto.

Todas las APIs deben verificar Neon Auth en el servidor, resolver la identidad interna y filtrar por propietario. Nunca confiar en un user_id enviado por el navegador.

## Límites funcionales importantes

- No se conecta a bancos, no lee credenciales bancarias, no inicia transferencias bancarias y no custodia dinero.
- Los recordatorios no envían push ni ejecutan débitos. El usuario confirma cada movimiento.
- Las alertas de presupuesto y vencimientos se muestran dentro de la aplicación cuando se consulta el dashboard.
- La opción PDF usa la impresión del navegador; CSV es exportación nativa y compatible con Excel.
- No hay IA conectada en este MVP.

## Seguridad y producción

El esquema de aplicación actualmente tiene RLS desactivado; la defensa depende de DATABASE_URL privada y de filtros de propietario en todas las APIs. Antes de Production deben completarse pruebas con dos usuarios para todos los endpoints, pruebas de concurrencia de transferencias/pagos recurrentes, validación de cálculos, backup/restauración, límites de tasa, auditoría, exportación/borrado, privacidad y términos.

Neon Auth en Preview usa correo compartido para OTP y credenciales de Google de desarrollo. Para producción se necesita SMTP propio y credenciales OAuth de Google propias. No fusionar el PR ni aplicar 0002_recurring_payments.sql a Production hasta cerrar la validación y preparar rollback.

## Configuración local

1. Copia .env.example a .env.local.
2. Define NEON_AUTH_BASE_URL, NEON_AUTH_COOKIE_SECRET (32+ caracteres) y DATABASE_URL.
3. Configura Turnstile para el hostname local.
4. Para probar videos, obtén una clave API desde Pexels y configúrala como PEXELS_API_KEY en el entorno Preview/local (solo servidor; nunca NEXT_PUBLIC_). Consulta https://www.pexels.com/api/documentation/ y https://www.pexels.com/license/.
5. En plata-ai/: npm install, npm run dev.
