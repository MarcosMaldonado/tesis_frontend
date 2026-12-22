# IncidentClicPy — Frontend

SPA responsive construida con React 19, Vite, React Router, Axios, Tailwind CSS y Lucide. Presenta experiencias adaptadas para superadministrador, administrador, vecino y proveedor.

## Desarrollo local

```powershell
npm install
npm run dev
```

La API se espera en `http://localhost:8000/api`. Puede modificarse con `VITE_API_URL`.

## Verificación

```powershell
npm run build
npm run lint
```

Para ejecutar la plataforma completa con MySQL, Redis, MinIO y Mailpit, usa `docker compose up -d --build` desde el repositorio hermano `tesis_backend`.

## Registro y administración de vecinos

- `/registro`: alta con código o enlace de invitación del administrador. La comunidad y el departamento se toman de la invitación.
- `/usuarios`: administración de cuentas e invitaciones, disponible para administrador y superadministrador. Incluye alta directa, edición, habilitación y revocación de invitaciones.
- `/notificaciones`: bandeja personal con marcado de lectura.
- Las incidencias admiten adjuntos privados, búsqueda y paginación desde el servidor y cambios de estado según rol y transición permitida.

Los tokens vencidos o revocados devuelven la interfaz al acceso. Los detalles de SendGrid y permisos están documentados en `tesis_backend/docs/ACCESS_INVITATIONS_AND_SENDGRID.md`.

## Gestión y seguimiento

- Usuarios: alta directa, contraseñas generadas o manuales, cambio obligatorio al ingresar, invitaciones y archivo lógico.
- Incidencias: detalle con reportante/fecha, fotos privadas, ampliación y estado “Sin foto”, historial y asignación según permisos.
- Comunidades y proveedores: fichas, altas, edición, búsqueda, paginación y activación/desactivación autorizadas.
- Informes: filtros mensuales, resumen, vista previa y PDF. Auditoría: eventos relevantes por edificio.
- Recuperación de contraseña y verificación de correo mediante enlaces temporales; envío gestionado exclusivamente por el backend.
- Presupuestos: gestión según perfil administrativo/proveedor, responsable y registro manual con comprobante privado. No está en el menú ni disponible por URL para el vecino; la API también bloquea presupuestos asignados, sus detalles e imágenes. El vecino conserva **Mis mensualidades** para sus alquileres/expensas y comprobantes. Adjuntar un comprobante no verifica automáticamente el pago ni mueve dinero.

La publicación online y migración a Supabase siguen pendientes. Ninguna clave privada de SendGrid o de base de datos debe configurarse como variable `VITE_*`.

## Planes y suscripciones

`/planes` muestra **Planes SaaS** al superadministrador (catálogo, comunidades y contratantes) y **Mi suscripción** al administrador (su comunidad, cambios/renovación e historial). Tarifas mensuales fijas USD 15/30/50, capacidades 20/50/sin máximo definido, catálogo de unidades y porcentaje utilizado/disponible cuando hay límite finito. Una selección exige confirmación y no procesa cobros. El plan anterior de demo se conserva hasta una selección explícita; no se contrata automáticamente en nombre del usuario. Reglas completas en `tesis_backend/docs/SAAS_PLANS_AND_SUBSCRIPTIONS.md`.

La renovación Básico de Arasy con AdamsPay de **Pruebas** fue validada: PYG 97.500 a la referencia acordada de 6500 PYG/USD, checkout Simulador y transacción 4408093008616 Cobrada. Catálogo y suscripción muestran USD y referencia en guaraníes. `/suscripcion/retorno` acepta `doc_id` real y `doc` legacy sin confirmar pagos por parámetros de URL; la API consulta al proveedor y aplica una sola renovación. No se capturan tarjetas completas ni CVV. No hay producción ni webhook público habilitado. Configuración privada y evidencia: `tesis_backend/docs/ADAMSPAY_SAAS_SANDBOX.md`. Pruebas del retorno: `npm test`.
