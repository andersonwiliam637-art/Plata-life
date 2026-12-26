# PLATA LIFE — estrategia de producto y posicionamiento comercial

**Fecha de revisión:** 17 de diciembre de 2026  
**Mercado inicial:** Guatemala · GTQ  
**Producto:** finanzas personales + bienestar físico

## 1. Posicionamiento

PLATA LIFE ayuda a una persona a registrar, entender y planificar sus finanzas personales, y a mantener un registro sencillo de hábitos y actividad física. No es un banco, no custodia fondos y no ejecuta transferencias bancarias.

Propuesta principal: **“Entiende tu dinero. Organiza tus metas. Mejora tus hábitos.”**

### Diferenciación buscada
- Localización Guatemala: quetzales, fechas y ciclos de pago quincenales como caso de uso prioritario.
- Finanzas y bienestar físico en una misma aplicación.
- Registro manual sencillo, transferencias contables entre cuentas propias y estadísticas comprensibles.
- Privacidad: no pedir credenciales bancarias ni acceder a cuentas externas en el MVP.
- Cifras siempre calculadas desde movimientos reales; no rellenar ni inventar datos.

## 2. Revisión competitiva

La revisión de posicionamiento público de productos comparables encontró:

| Producto | Lo que comunica públicamente | Aprendizaje para Plata-Life |
| --- | --- | --- |
| [EZer Guatemala](https://www.ezerapp.com/gt/es/) | Registro, presupuestos, metas, gráficos, recordatorios, exportación y funciones familiares; publica planes Free y Plus. | Los usuarios entienden el valor de límites, metas y exportación. |
| [Flowi GT](https://flowigt.com/) | Contexto guatemalteco, quetzales, quincenas, disponible real y captura por voz/foto/texto; publica Free y Premium. | Hablar de “lo que tienes disponible hasta tu próximo pago” es un mensaje local atractivo, siempre que se calcule de forma transparente. |
| [Finny](https://finny.gt/app) | Asistente, WhatsApp, voz, foto, IA, recordatorios y control de deudas. | La captura rápida elimina fricción; la IA debe llegar después de tener datos limpios y control de costes. |
| [SaldoGT](https://misaldo.lat/) | Calendario de pagos, ingresos recurrentes, escaneo de recibos, informes y asistencia IA. | Los pagos recurrentes, calendario y exportaciones son funciones prácticas y fáciles de explicar. |
| [QUIVO](https://thequivoapp.com/) | Seguimiento, categorización, rachas de ahorro y personalización; posiciona el producto como gestión financiera, no como banco. | Una aplicación útil no necesita ejecutar pagos bancarios para aportar valor. |
| [Wallet by BudgetBakers](https://budgetbakers.com/) | Presupuestos, seguimiento, metas, estadísticas, cuentas compartidas y sincronización bancaria donde está disponible. | Los informes visuales y el desglose de movimientos son parte central del producto. |
| [Monarch Money](https://www.monarch.com/) | Flujo de caja, patrimonio, colaboración y reportes interactivos. | Los gráficos deben permitir comprender el dato y profundizar en los movimientos que lo componen. |
| [YNAB](https://www.ynab.com/features) | Planificación por prioridades, metas y herramientas para deudas. | El usuario necesita tomar decisiones antes de gastar, no solo mirar gráficos históricos. |

Los precios y funciones publicados por los competidores pueden cambiar por país y fecha. La tabla es una referencia de posicionamiento, no una comparación contractual ni una afirmación de equivalencia funcional.

## 3. Funcionalidades objetivo

### Núcleo
1. Ingresos y gastos en GTQ.
2. Cuentas personales: efectivo, banco, ahorro, crédito y otras.
3. Metas y presupuestos con progreso.
4. Transferencias internas entre cuentas propias. Dos apuntes vinculados, una sola operación; excluidas de ingresos, gastos y consumo de presupuesto.
5. Calendario/recordatorios de pagos e ingresos recurrentes. Registrar un pago requiere confirmación del usuario; no se realizan cargos automáticos.
6. Gráficos mensuales de ingresos y gastos, flujo neto, tasa de ahorro y distribución por categoría.
7. Exportación CSV compatible con Excel y vista imprimible para guardar como PDF.
8. Registro de actividad física, rutinas y sesiones.

### Próximas oportunidades
- Planificador quincenal: fecha de pago 15/30 configurable, ingresos esperados, compromisos próximos y cálculo de dinero restante. Presentarlo como estimación basada en lo que el usuario registra, no como saldo bancario.
- Planificador de deuda: saldos, tasas introducidas por el usuario, cuotas y simulación de estrategias de pago.
- Importación de estados bancarios CSV: mapeo de columnas, revisión previa, detección de duplicados y confirmación antes de incorporar movimientos. No pedir usuario/contraseña bancaria.
- Captura rápida de recibos por foto y voz, con revisión humana antes de guardar.
- Categorías personalizadas y reglas para sugerir categorías.
- Presupuestos compartidos/familiares con invitaciones y permisos separados.
- Patrimonio neto: activos menos deudas introducidas por el usuario.
- Copia/exportación integral y flujo de cierre/eliminación de cuenta.
- Alertas push/email solo cuando exista infraestructura, consentimiento y preferencias del usuario.

### No incluir en el MVP
- Transferencias bancarias reales, custodia de fondos o iniciación de pagos.
- Conexión automática a bancos con credenciales compartidas.
- Asistente que emita recomendaciones financieras personalizadas sin controles, fuentes y límites claramente definidos.

## 4. Gráficos y analítica

Los informes deben usar exclusivamente datos de la persona autenticada y mostrar:
- Ingresos vs gastos por mes.
- Gastos por categoría.
- Flujo neto (ingresos menos gastos).
- Tasa de ahorro: flujo neto / ingresos; explicar que puede ser negativa o no aplicable si no hay ingresos.
- Progreso de presupuestos con umbrales visibles 70%, 90% y 100%.
- Progreso y fecha estimada de metas cuando existan suficientes datos.
- Próximos pagos/ingresos y compromisos próximos.

Reglas:
- No inventar balances ni proyecciones.
- Excluir ambos lados de una transferencia interna de los informes de ingresos/gastos.
- Permitir cambiar 3, 6 o 12 meses y exportar CSV.
- El PDF debe ser una impresión del informe y tener formato legible sin controles de interfaz.

## 5. Modelo comercial sugerido

Modelo freemium. Mantener el núcleo útil y cobrar por profundidad, conveniencia y ahorro de tiempo.

| Nivel | Precio de prueba | Alcance propuesto |
| --- | ---: | --- |
| Free | Q0 | Registro de ingresos/gastos, una o dos cuentas, presupuesto/meta básica, resumen del mes y seguimiento de bienestar. |
| Pro | Q29 lanzamiento / Q39 precio objetivo al validar | Cuentas y metas ampliadas, presupuestos múltiples, transferencias internas, recordatorios recurrentes, informes de 12 meses, CSV/PDF, planificador quincenal y deuda. |
| Premium | Q49 orientativo, fase posterior | Todo Pro, planificación familiar, informes avanzados y captura asistida de recibos/voz cuando su costo por uso esté medido. |

Los precios son hipótesis para experimentación, no una decisión final ni una previsión de conversión. Validar disposición a pagar, costes de soporte, almacenamiento, correo, herramientas y posible IA antes de fijarlos.

Principios:
- No ocultar los controles esenciales de seguridad, privacidad o cierre de cuenta tras un pago.
- No vender datos ni insertar publicidad invasiva en un gestor de finanzas.
- El backend debe ser la fuente de verdad del plan. No basta con ocultar botones.
- Suscripciones/cobros solo después de implementar webhooks firmados, idempotencia, estados de suscripción y conciliación.

## 6. Arquitectura técnica

- Next.js App Router + React + TypeScript desplegado en Vercel.
- Neon Managed Auth para identidad y sesiones.
- Neon PostgreSQL como fuente de verdad de movimientos, cuentas y actividad.
- Cloudflare Turnstile en registro/login.
- Consultas con parámetros y usuario interno resuelto en el servidor a partir de sesión válida.
- Mantener la cadena de conexión solo en servidor.
- Evitar integración bancaria en el MVP.
- Exportaciones construidas desde consultas filtradas por el usuario.
- Para pagos recurrentes, el servidor solo registra un movimiento cuando el usuario pulsa “Registrar pago”; nunca se intenta debitar una tarjeta o cuenta bancaria.

## 7. Plan por fases

1. Completar la prueba de Preview de transferencias internas, recordatorios recurrentes, alertas de presupuesto e informes.
2. Pruebas con dos usuarios sobre todas las operaciones nuevas; incluir intentos de acceso cruzado y endpoints no autenticados.
3. Revisar conciliación de balances, transferencias emparejadas, fechas y reportes.
4. Añadir planificador quincenal y deudas.
5. Añadir importación CSV con detección de duplicados.
6. Validar precio y planes con usuarios; conectar cobros solo después.
7. Auditoría de seguridad, backups/restauración, exportación/borrado, privacidad y términos.
8. Corte a Production solo tras un checklist aprobado y migraciones revisadas.

## 8. Estado de implementación de esta rama

- Se añadieron APIs y UI para transferencias internas, pagos/ingresos recurrentes como recordatorios, gráficos mensuales, categorías y exportación CSV/impresión PDF.
- Se añadió la tabla recurring_payments a la rama Neon de Preview, junto con la migración 0002_recurring_payments.sql.
- Producción y el dominio oficial no se migraron.
- Build READY de Vercel no demuestra pruebas end-to-end. Quedan pendientes pruebas funcionales, de concurrencia, propiedad multiusuario, backup/restauración y una revisión de seguridad antes de producción.
