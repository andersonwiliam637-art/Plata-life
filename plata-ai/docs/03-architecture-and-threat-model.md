# Arquitectura y modelo de amenazas — Neon Auth

## Arquitectura desplegada
- Next.js 16 App Router + TypeScript + React 19 en Vercel.
- Neon Managed Auth (Better Auth) gestiona identidad, email/password, OTP y sesiones. Supabase Auth fue eliminado del código desplegado.
- Neon PostgreSQL almacena los datos de la aplicación.
- El servidor usa `NEON_AUTH_BASE_URL`, `NEON_AUTH_COOKIE_SECRET` y `DATABASE_URL` privado.
- Cloudflare Turnstile se valida del lado del servidor en registro e inicio de sesión.
- El rol de ejecución de PostgreSQL `plata_life_runtime` no es superusuario ni tiene `BYPASSRLS`.

## Fronteras de confianza
1. Navegador: no confiable; todos los formularios y UUID pueden manipularse.
2. Servidor Next.js: valida las sesiones Neon Auth y aplica contexto de RLS transaction-local para todas las consultas de negocio.
3. Neon Managed Auth: fuente única de identidad. El servidor lee la sesión con `auth.getSession()`.
4. Neon PostgreSQL: persistencia de datos y RLS forzado en las tablas públicas.
5. Webhook de Recurrente: se valida la firma Svix antes de asignar el contexto de servicio.

## Modelo de propiedad de datos
- El ID de Neon Auth se vincula al UUID interno en `app_users` con `auth_provider='neon'`.
- El helper de base de datos resuelve el usuario autenticado y añade `app.plata_life_user_id` y `app.plata_life_auth_subject` con configuración local a la transacción.
- Las 14 tablas públicas de negocio usan RLS y FORCE RLS; las políticas separan datos por usuario. Los eventos webhook quedan limitados al contexto de servicio validado.
- El navegador nunca define el propietario efectivo. Los filtros SQL por owner se conservan como defensa adicional.
- Las transferencias internas bloquean ambas cuentas en orden determinista y recalculan el saldo antes de insertar los dos apuntes dentro de la transacción Neon.

## Amenazas y mitigaciones
- Exposición entre usuarios: Neon Auth server-side, filtros por propietario y RLS; probar manipulación de IDs y endpoints con dos usuarios.
- Filtración de credenciales: `DATABASE_URL` y secretos permanecen como variables server-side de Vercel.
- Perfil manipulado: se sanitiza y limita el nombre; los metadatos de perfil no otorgan permisos.
- Sesiones: cada ruta privada valida la sesión aunque el proxy redirija.
- Webhook falsificado: verificación Svix, tolerancia temporal, comparación segura y deduplicación por ID del mensaje.
- Integridad financiera: transferencias en una transacción y movimientos recurrentes confirmados por el usuario.
- Abuso/costo: Turnstile está habilitado; agregar rate limiting y métricas por usuario antes de ampliar el tráfico.

## Entornos
- Local: `.env.local` derivado de `.env.example`.
- Preview: rama Neon aislada, URL Auth y conexión PostgreSQL propias.
- Production: `https://plata-life.vercel.app`, Neon Auth Production, `plata_life_runtime`, RLS forzado, snapshot y rama de respaldo anteriores al corte.

## Hardening restante
- Prueba de restauración del backup.
- Rate limiting, auditoría de negocio y alertas operativas.
- Exportación y eliminación de cuenta, privacidad, términos y retención de datos.
- Evento de prueba firmado del proveedor Recurrente y prueba de reintentos.
- SMTP propio opcional para remitente de marca; Google OAuth solo tras configurar credenciales propias.
- Service worker/offline PWA no forma parte de esta entrega.
