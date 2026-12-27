# Auditoría de release — Neon Auth en Production

## Estado verificado — 27 de diciembre de 2026

### Aplicación y despliegue
- PR #4 se integró a `main`; merge commit: `5f286b6bbc28c7373e0323b61f36701ba67ab43a`.
- Vercel Production: `READY`, proyecto único `plata-life`, dominio `https://plata-life.vercel.app`.
- GitHub Actions para el merge commit: success; instalación, `npm audit --audit-level=high` (0 vulnerabilidades), ESLint, Next.js build y smoke test de APIs protegidas.
- El código desplegado no incluye rutas ni dependencias de Supabase Auth. Neon Auth es el proveedor único de identidad.
- Siete APIs privadas probadas directamente en Production responden 401 sin sesión: transactions, transfers, recurring, reports, guided routines, recipes y billing.
- Login page responde 200. La ruta GET del webhook Recurrente responde 200 y confirma que el secreto está configurado.
- No se observaron errores de runtime ni errores agrupados en la ventana consultada después del despliegue.

### Neon Production
- Neon Auth Better Auth está habilitado con email/password, OTP, recuperación y origen de confianza `https://plata-life.vercel.app`.
- Se aplicaron las migraciones 0002, 0003 y 0006.
- `recurring_payments` existe; currency es `character(3)`.
- Las 14 tablas públicas de negocio tienen RLS habilitado y `FORCE ROW LEVEL SECURITY`; se verificaron 18 políticas.
- El rol `plata_life_runtime` se validó con `rolsuper=false`, `rolbypassrls=false`; sin contexto RLS no ve cuentas ni movimientos.
- Vercel Production `DATABASE_URL` utiliza ese rol limitado.
- Antes del corte se creó un snapshot y una rama de respaldo. La base productiva y el directorio Neon Auth tenían cero usuarios y cero datos financieros al momento de la migración; no se copiaron datos de Preview.

### Prueba de aislamiento
- En Preview, con dos usuarios semilla y el rol runtime: sin contexto, cero cuentas visibles; con el contexto del usuario A, A ve sus cuentas y no ve las de B; un UPDATE dirigido a B afectó cero filas.
- Las mismas migraciones/políticas están aplicadas en Production. Las solicitudes anónimas reales en Production son rechazadas con 401.
- La validación autenticada completa posterior al corte sigue siendo necesaria en el dominio Production.

## Pendiente de certificación, no bloquea el despliegue

- Ejecutar primer registro OTP y autenticación real en Production. No existían usuarios Neon Auth productivos al finalizar el corte; cada persona debe registrarse de nuevo. Los usuarios y registros de prueba de Preview no se trasladaron.
- Verificar desde el panel Recurrente el envío de un evento sandbox firmado al endpoint `/api/webhooks/recurrente`; completar reintentos, idempotencia y transición del plan. El secreto de producción existe y el código valida Svix, pero no se ejecutó un evento real del proveedor.
- Ejecutar restore drill desde snapshot/backup branch.
- Terminar rate limiting, auditoría de negocio, exportación/eliminación de cuenta, política de privacidad y términos.
- SMTP usa remitente compartido de Neon. Google OAuth queda deshabilitado hasta disponer de client ID/secret propios.

## Controles funcionales previos
El usuario reportó nueve pruebas del Preview sin errores: registro/autenticación, cuentas y movimientos, transferencias, saldo, recordatorios, informes, rutinas/recetario, separación de usuarios e instalación PWA. Después se añadió RLS transaction-local; la prueba directa de aislamiento en Preview pasó. Repetir el conjunto mínimo de flujos autenticados en Production como validación post-corte.
