# PLATA LIFE — fases pendientes y criterios de aceptación

## Implementado en el código fuente (no certificado)
- Alineación de APIs financieras y fitness con las 11 tablas reales de Neon.
- Mapeo de identidad a UUID interno de `app_users`.
- Registro de ingresos/gastos, cuentas GTQ, presupuestos y metas.
- Edición/eliminación de movimientos, entrenamientos, metas y presupuestos con filtro de propietario.
- Resúmenes mensuales y saldos de cuentas calculados en SQL.
- Workflow de CI para lint y build.
- Migración en curso a Neon Managed Auth: sesiones, registro e inicio de sesión, email OTP, Google OAuth y recuperación de contraseña.

## Fase 1 — Verificación técnica
- Instalar dependencias en CI y comprobar lint y build con `@neon/auth`.
- Corregir todos los errores y advertencias de TypeScript/ESLint.
- Pruebas de API con sesión válida, ausente, expirada y payloads inválidos.
- Pruebas de aislamiento de dos usuarios para cada GET/PATCH/DELETE/POST.
- Persistencia: crear, actualizar, recargar y borrar registros en el Neon de prueba.
- Verificar cálculos con movimientos, cuentas, transferencias y límites de periodo.

## Fase 2 — Fitness completo
- Crear y editar rutinas.
- Catálogo de ejercicios y asociación de ejercicios a rutinas.
- Registrar sesiones con ejercicios, series, repeticiones y descanso.
- Historial por rutina y métricas descriptivas, sin recomendaciones médicas.

## Fase 3 — Operación segura
- Rate limiting por usuario e IP para endpoints sensibles.
- Exportación y borrado de cuenta con flujo verificado y retención documentada.
- Auditoría de cambios financieros y reglas de conciliación de cuentas.
- Logs sin PII ni secretos, alertas y monitoreo.
- Backups automáticos y prueba real de restauración.
- Revisión de RLS y/o fortalecimiento verificable del control de propietario en las APIs.

## Fase 4 — Preparación comercial y legal
- Política de privacidad, términos, consentimiento y avisos claros sobre el alcance del producto.
- Definir soporte, retención, recuperación de cuentas y respuesta a incidentes.
- Revisar dependencias y controles de seguridad con herramientas externas.
- Configurar SMTP propio y credenciales OAuth propias de Google antes de admitir usuarios finales.

## Fase 5 — Despliegue
- Validar Neon Auth en Preview aislado.
- Verificar Site/Trusted Origins, OTP, OAuth y recuperación.
- Configurar variables de Production con una URL Auth y conexión Neon de la rama production.
- Habilitar Neon Auth en la rama Neon production solamente después de aprobar Preview y proteger un punto de restauración.
- Promover el despliegue PWA validado a Vercel Production.
- Conectar el dominio oficial solo después de pruebas reproducibles.

## Fase 6 — IA (intencionalmente aplazada)
- Definir una función concreta, opt-in y medible.
- Minimizar datos; no enviar transacciones completas por defecto.
- Separar cálculo financiero determinista de cualquier explicación del modelo.
- Mostrar límites y fuentes; no ofrecer consejos financieros regulados ni prometer resultados.

## Criterio de salida a producción
No declarar la aplicación lista hasta que las fases 1–5 se hayan ejecutado en un entorno aislado con resultados reproducibles. La nueva UI y los endpoints añadidos no acreditan una compilación o prueba funcional que aún no se haya ejecutado.