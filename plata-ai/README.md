# PLATA LIFE — finanzas personales + bienestar físico

Aplicación mobile-first para Guatemala, con interfaz en español y moneda base GTQ. PLATA LIFE combina control de dinero, presupuestos, metas, recordatorios, informes y registro de bienestar físico.

## Arquitectura desplegada

- **Frontend y API:** Next.js 16 App Router + TypeScript + React 19.
- **Producción:** Vercel, proyecto único `plata-life`, dominio `https://plata-life.vercel.app`.
- **Identidad:** Neon Managed Auth (Better Auth), email/contraseña y verificación OTP. No hay código de Supabase Auth en la versión desplegada.
- **Base de datos:** Neon PostgreSQL. `DATABASE_URL` está solo en servidor y usa el rol de ejecución `plata_life_runtime` sin `BYPASSRLS`.
- **Seguridad:** Cloudflare Turnstile en registro e inicio de sesión; FORCE ROW LEVEL SECURITY en las 14 tablas públicas de negocio.
- **Pagos:** Recurrente, con planes Free Q0, Pro Q39/mes y Premium Q69/mes.

## Estado de Production — 27 diciembre 2026

- Vercel Production está en estado READY, desde `main`, commit `5f286b6bbc28c7373e0323b61f36701ba67ab43a`.
- Neon Auth Production está habilitado para `https://plata-life.vercel.app`, con email/password, OTP y recuperación.
- Migraciones `0002_recurring_payments.sql`, `0003_recurring_currency_width.sql` y `0006_row_level_security.sql` aplicadas a Production.
- `recurring_payments` existe y su moneda es `character(3)`.
- Las 14 tablas públicas inspeccionadas tienen RLS habilitado y forzado; 18 políticas aplicadas.
- El rol `plata_life_runtime` tiene `rolsuper=false` y `rolbypassrls=false`. Vercel Production usa su conexión.
- Snapshot y rama de respaldo previos al corte: `plata-life-production-before-neon-cutover-2026-12-27` y `plata-life-production-backup-2026-12-27`.
- El CI de Production pasó instalación, auditoría de dependencias (0 vulnerabilidades), lint, build y smoke test de las APIs protegidas.
- Las rutas privadas devuelven 401 sin sesión. El endpoint GET del webhook Recurrente informa que el secreto de firma está configurado.
- La base de datos de Production y Neon Auth no contenían usuarios ni movimientos al momento del corte. No se copiaron datos de prueba de Preview.

**Importante para el primer acceso:** crea una cuenta nueva en Production mediante registro y OTP. Las cuentas de prueba creadas en Neon Preview no se trasladaron a Production.

## Funcionalidad implementada

- Registro, login, OTP de correo, cierre de sesión y recuperación de contraseña mediante Neon Auth.
- Cambio de contraseña desde Seguridad.
- Registro, edición y eliminación de ingresos/gastos.
- Cuentas GTQ de efectivo, banco, ahorro, crédito y otras.
- Transferencias contables internas entre cuentas propias, con bloqueo de las dos cuentas y escrituras atómicas. No envían dinero a bancos.
- Presupuestos y metas.
- Recordatorios de pagos e ingresos recurrentes; el usuario confirma cada registro. No se ejecutan cargos automáticos.
- Informes de 3, 6 y 12 meses, exportación CSV e impresión/guardado PDF.
- Registro de entrenamientos, rutinas personales, sesiones, 8 rutinas guiadas para casa y recetario LATAM.
- Videos de referencia mediante el reproductor oficial de YouTube.

## Seguridad y límites operativos

Todas las APIs validan Neon Auth en el servidor, resuelven la identidad interna y consultan con contexto RLS transaction-local. El navegador no determina el `user_id`. La prueba RLS directa en Preview confirmó que el usuario A solo ve sus cuentas y no puede leer ni modificar las del usuario B.

Las transferencias son contables entre cuentas internas. Los recordatorios no envían push ni ejecutan débitos. La PWA es instalable; esta entrega no incorpora service worker ni caché offline. No hay conexión bancaria, custodia de fondos ni IA conectada.

## Pendiente de endurecimiento y certificación

- Completar desde Production una sesión autenticada real después del corte: registro OTP, login, primera cuenta/movimiento, transferencia y recordatorio.
- Probar un evento Recurrente firmado desde el entorno de pruebas del proveedor, además de reintentos y duplicados. El secreto existe en Vercel; la entrega real de eventos desde el panel de Recurrente debe quedar verificada.
- Ejecutar una restauración de ensayo desde el respaldo; existe snapshot y rama de respaldo, pero no se ha hecho un restore drill.
- Completar rate limiting, auditoría de negocio, exportación/eliminación de cuenta, aviso de privacidad y términos.
- SMTP usa actualmente el remitente compartido de Neon. Google OAuth permanece deshabilitado hasta registrar credenciales propias.

## Configuración local

1. Copia `.env.example` a `.env.local`.
2. Define `NEON_AUTH_BASE_URL`, `NEON_AUTH_COOKIE_SECRET` (32+ caracteres) y `DATABASE_URL`.
3. Configura Turnstile para el hostname local.
4. En `plata-ai/`: `npm install`, `npm run dev`.
