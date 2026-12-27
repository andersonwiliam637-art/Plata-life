# PLATA LIFE — finanzas personales + bienestar físico

Aplicación mobile-first para Guatemala, con interfaz en español y moneda base GTQ. PLATA LIFE combina control de dinero, presupuestos, metas, recordatorios, informes y registro de bienestar físico.

## Arquitectura

- **Frontend y API:** Next.js 16 App Router + TypeScript + React 19.
- **Despliegue:** Vercel.
- **Identidad:** Neon Managed Auth (Better Auth), email/contraseña, verificación OTP y Google OAuth.
- **Base de datos:** Neon PostgreSQL mediante @neondatabase/serverless; DATABASE_URL solo en servidor.
- **Anti-bots:** Cloudflare Turnstile en registro e inicio de sesión.

## Esquema Neon

El esquema de negocio base contiene 11 tablas. Preview añade `recurring_payments`; las migraciones de facturación añaden `app_subscriptions` y `billing_webhook_events`. Neon Auth mantiene sus tablas en `neon_auth`. En la inspección del 27 de diciembre de 2026, Production tenía las tablas de facturación y `email_verified`, pero aún no tenía `recurring_payments`; Preview sí tenía esa tabla.

**Advertencia:** `neon/migrations/0001_plata_life.sql` es una migración antigua del starter; no representa el esquema existente y no debe ejecutarse sobre la base actual. `0002_recurring_payments.sql` y `0003_recurring_currency_width.sql` se aplicaron y verificaron en Preview. No se han aplicado a Production; requieren una ventana de cambio con respaldo y verificación.

## Funcionalidad implementada en código

- Registro, login, OTP de correo, Google OAuth de desarrollo, cierre de sesión y recuperación de contraseña mediante Neon Auth.
- Cambio de contraseña desde Seguridad, con solicitud de revocación de otras sesiones.
- /api/routines/templates/import: copia una rutina guiada al espacio privado del usuario.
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
- Videos de apoyo preseleccionados para los 8 programas guiados, insertados mediante el reproductor oficial de YouTube. No se descarga ni se almacena contenido audiovisual de terceros; cada bloque incluye un enlace alternativo a YouTube.

## Endpoints financieros adicionales

- /api/transfers y /api/transfers/[id]: transferencias internas propias.
- /api/recurring, /api/recurring/[id] y /api/recurring/[id]/pay: recordatorios y registro confirmado de pago/ingreso.
- /api/reports?months=3|6|12: agregados para informes.
- /api/transactions y /api/budgets: excluyen transferencias vinculadas de los cálculos de ingresos/gastos y presupuesto.

Todas las APIs deben verificar Neon Auth en el servidor, resolver la identidad interna y filtrar por propietario. Nunca confiar en un `user_id` enviado por el navegador. Las transferencias internas usan una transacción HTTP de Neon que bloquea ambas cuentas en orden determinista antes de recalcular el saldo y registrar los dos apuntes.

## Límites funcionales importantes

- No se conecta a bancos, no lee credenciales bancarias, no inicia transferencias bancarias y no custodia dinero.
- Los recordatorios no envían push ni ejecutan débitos. El usuario confirma cada movimiento.
- Las alertas de presupuesto y vencimientos se muestran dentro de la aplicación cuando se consulta el dashboard.
- La opción PDF usa la impresión del navegador; CSV es exportación nativa y compatible con Excel.
- No hay IA conectada en este MVP.

## Seguridad y producción

RLS sigue desactivado en las tablas públicas de negocio; la defensa actual depende de `DATABASE_URL` privada y de filtros de propietario en cada API. Esto es una limitación conocida, no una certificación de aislamiento. Antes de habilitar usuarios reales deben completarse pruebas autenticadas con dos usuarios para cada endpoint, pruebas de concurrencia e idempotencia, validación de cálculos, backup/restauración, límites de tasa, auditoría, exportación/borrado, privacidad y términos.

Neon Auth está provisionado en Preview y en la rama Neon Production, pero el despliegue web de Production todavía sirve el commit anterior con Supabase Auth. La versión de Neon Auth usa correo compartido en Preview; Production aún requiere SMTP propio y credenciales OAuth propias si se habilita Google. No fusionar el PR ni promover el despliegue hasta cerrar las pruebas y preparar rollback. La migración `0002_recurring_payments.sql` también queda pendiente para Production.

## Configuración local

1. Copia .env.example a .env.local.
2. Define NEON_AUTH_BASE_URL, NEON_AUTH_COOKIE_SECRET (32+ caracteres) y DATABASE_URL.
3. Configura Turnstile para el hostname local.
4. Los videos guiados se reproducen desde YouTube mediante URLs de inserción; no requieren API Key. La disponibilidad depende de que el creador mantenga el video público y permita su inserción.
5. En plata-ai/: npm install, npm run dev.
