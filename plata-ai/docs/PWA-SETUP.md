# Plata-Life PWA

Plata-Life incluye un manifiesto App Router y un icono SVG escalable en `/icons/plata-life-icon.svg`. La paleta usa verde-negro profundo (`#06110e`), menta (`#5df2a5`) y acento coral wellness.

## Estado de instalación

- La aplicación se sirve por HTTPS en `https://plata-life.vercel.app`.
- El manifiesto define nombre, modo standalone, start URL, color de tema e icono SVG.
- La instalación fue probada manualmente en Chrome Android sobre Preview; el corte de Production mantiene los mismos recursos PWA.
- No hay service worker ni caché offline. Los datos financieros y las respuestas autenticadas de API no se guardan localmente.

## Validación pendiente

- Ejecutar Lighthouse y Chrome DevTools > Application > Manifest en el dominio Production.
- Confirmar instalación y sesión después del primer registro/login Neon Auth en Production.
- Añadir exports PNG 192x192 y 512x512 más Apple touch icon para compatibilidad ampliada.
- El modo offline no está implementado en esta entrega.

## Producción

La aplicación está desplegada desde `main` en el proyecto Vercel `plata-life`. Neon Managed Auth y Neon PostgreSQL son los únicos servicios de identidad y datos. La conexión de base de datos es server-side y usa un rol limitado con FORCE RLS.

No activar Google OAuth hasta disponer de credenciales propias y orígenes de callback configurados. Neon Auth usa actualmente el remitente compartido de Neon. Nunca exponer `DATABASE_URL` con prefijo `NEXT_PUBLIC_`.
