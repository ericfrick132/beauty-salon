# Fichas de tienda de TurnosPro: propuesta (no publicada)

Propuesta para App Store (id 6775843253, `com.ericfrick.turnospro`) y Google Play (`com.ericfrick.turnospro`). **Nada de esto está cargado en las tiendas**: se copia a mano en App Store Connect y Play Console.

Estado al 08/12/2026:

- **App Store:** publicada, versión 1.4. Categoría Negocios. 0 calificaciones. 4 capturas: Clientes, Equipo, Perfil y Servicios. Ninguna muestra la agenda, que es la pantalla principal. La de Perfil muestra "Demo Apple Review / test1234" y la de Equipo dice "Employee" en inglés.
- **Google Play:** prueba cerrada. `play.google.com/store/apps/details?id=com.ericfrick.turnospro` da 404. Cuando pase a producción, cargar la URL en `src/marketing-next/app/(lib)/stores.ts` (`PLAY_STORE_URL`): aparecen solos el badge, el `sameAs` y el `installUrl`.

Criterio: los textos dicen solo lo que la app hace hoy (pantallas de `~/code/ios/turnospro`). No hay reseñas, cifras de clientes ni el agente de IA (discontinuado).

Marcas de terceros: WhatsApp, Mercado Pago, AgendaPro y Booksy **no van** en nombre, subtítulo, keywords ni descripción corta. Apple (guía 2.3.7) y Google (política de metadatos) rechazan marcas ajenas en esos campos. Mercado Pago y WhatsApp sí pueden ir en la descripción larga, porque describen una integración real. Para competir con AgendaPro y Booksy se usan los términos genéricos por los que se buscan esas apps: agenda, citas, reservas, salón, belleza, barbería y peluquería.

---

## App Store (es-AR / Español de México como localización principal)

| Campo | Texto | Caracteres |
| --- | --- | --- |
| Nombre | TurnosPro: agenda de turnos | 27 / 30 |
| Subtítulo | Turnos online para tu negocio | 29 / 30 |
| Keywords | `peluqueria,barberia,estetica,uñas,salon,citas,reservas,señas,cobros,recordatorios,clientes,spa` | 94 / 100 |
| Texto promocional | Tus clientes reservan solos desde tu link y pagan la seña con Mercado Pago. Vos ves la agenda del día, los clientes y lo que cobraste desde el celular. | 151 / 170 |

Notas sobre las keywords:
- Sin espacios después de las comas.
- No repiten palabras del nombre ni del subtítulo ("turnos", "agenda", "online", "negocio"): Apple ya las indexa desde ahí.
- Si sobran caracteres después de probar, sumar `belleza`.

### Descripción (es-AR)

```
TurnosPro es un sistema de turnos online para negocios que trabajan con turnos: peluquerías, barberías, centros de estética, manicuras, spas, consultorios y psicólogos. Esta es la app para vos y tu equipo: tus clientes no descargan nada, reservan desde tu link.

TU DÍA, EN EL CELULAR
• Agenda del día y de la semana, con el estado de cada turno.
• Turnos nuevos y bloqueos de horario (almuerzo, trámites, vacaciones).
• Cuántos turnos y cuánta plata entró en el día, y el resumen del período.
• Avisos al instante cuando entra o se cancela un turno.

CLIENTES, SERVICIOS Y EQUIPO
• Buscá un cliente y llamalo o escribile por WhatsApp con un toque.
• Cada servicio con su duración y su precio.
• Sumá a tu equipo: cada profesional con su agenda y sus horarios.

COBROS
• Registrá cobros y mirá qué turnos quedaron pendientes de pago.
• Tus clientes pagan la seña con Mercado Pago al reservar desde tu link y el turno se confirma solo.

TU LINK DE RESERVAS
• Copiá y compartí tu link (tunegocio.turnos-pro.com) en Instagram, WhatsApp o tu perfil de Google.
• Tus clientes eligen servicio, profesional y horario las 24 horas, sin crear una cuenta.

Creá tu negocio desde la app o desde la web, con el mismo usuario. Hay un plan Gratuito para siempre, sin tarjeta: 100 reservas por mes y hasta 3 agendas. Los recordatorios y la confirmación por WhatsApp desde el número de tu negocio vienen desde el plan Plus.

Más información, precios y centro de ayuda: https://turnos-pro.com

Suscripción auto-renovable: el pago se carga a tu Apple ID al confirmar y se renueva salvo que canceles al menos 24 h antes del fin del período; la gestionás desde Ajustes de tu cuenta.
Términos: https://turnos-pro.com/terminos · Privacidad: https://turnos-pro.com/privacidad
```

(El párrafo de la suscripción reproduce el texto que ya está publicado; mantenerlo mientras la app venda por StoreKit.)

### Novedades de la próxima versión (sugerido)

```
Mejoras de estabilidad y textos más claros.
```

### URLs

| Campo | URL |
| --- | --- |
| URL de soporte | https://turnos-pro.com/ayuda |
| URL de marketing | https://turnos-pro.com/app |
| Política de privacidad | https://turnos-pro.com/privacidad |

### Categorías

- Principal: **Negocios** (ya está).
- Secundaria: **Productividad**.

---

## Google Play (es-419)

| Campo | Texto | Caracteres |
| --- | --- | --- |
| Nombre de la app | TurnosPro: agenda de turnos | 27 / 30 |
| Descripción breve | Agenda de turnos para tu negocio: reservas, señas, cobros y recordatorios | 73 / 80 |

La descripción breve propuesta antes ("…señas con Mercado Pago y WhatsApp", 77) nombra dos marcas. Play lo tolera mejor que Apple, pero la política de metadatos desaconseja marcas ajenas en este campo. Queda la versión sin marcas.

### Descripción completa

La misma que la de App Store, sin el párrafo de "Suscripción auto-renovable" (en Android no hay StoreKit) y con estos términos dentro del texto, que es lo que Play indexa:

- "sistema de turnos", "agenda de turnos", "reservas online", "turnos online"
- "peluquería", "barbería", "estética", "uñas", "spa", "consultorio", "psicólogos"
- "seña", "Mercado Pago", "recordatorio de turnos", "WhatsApp"
- "salón de belleza", "citas" (para México y España)

Primer párrafo sugerido para Play (lo que se ve sin expandir):

```
TurnosPro es un sistema de turnos online para peluquerías, barberías, estética, uñas, spas y consultorios. Tus clientes reservan desde tu link y pagan la seña con Mercado Pago; vos manejás la agenda, los clientes y los cobros desde el celular.
```

### Categoría y etiquetas

- Categoría: **Empresa** (Business).
- Etiquetas: Agenda, Gestión de empresas, Productividad.

### URLs

| Campo | URL |
| --- | --- |
| Sitio web | https://turnos-pro.com/app |
| Política de privacidad | https://turnos-pro.com/privacidad |
| Correo de contacto | eric.frick@efcloud.tech (el mismo del sitio) |

---

## Capturas (iPhone 6,9" y teléfonos Android, mismas 8)

Hacerlas con la cuenta demo **Estudio Malva** (`estudio-malva`, demo@turnospro.app), que tiene profesionales y turnos cargados. Una captura por función, en este orden, con el texto arriba en 2 líneas como máximo:

| # | Pantalla | Texto de la captura |
| --- | --- | --- |
| 1 | Agenda del día con 6-8 turnos de distintos profesionales | Tu agenda del día, en el bolsillo |
| 2 | Inicio: turnos del día e ingresos | Cuántos turnos y cuánto cobraste hoy |
| 3 | Nuevo turno (elegir cliente, servicio y horario) | Dás un turno en segundos |
| 4 | Notificación de turno nuevo o cancelado | Te avisa cuando entra o se cancela un turno |
| 5 | Cobros: turnos pendientes de pago | Sabés quién te debe |
| 6 | Clientes con buscador | Tus clientes, a un toque |
| 7 | Servicios con duración y precio | Cada servicio con su duración y su precio |
| 8 | Tu link de reservas (Copiar / Compartir) | Tus clientes reservan solos desde tu link |

Cuidados:
- Nada de "Demo Apple Review", "test1234" ni textos en inglés ("Employee") en las capturas.
- Sin barras de notificaciones ajenas (en `app-turnospro-1.png` aparece "Todo listo para Apple Intelligence").
- Las mismas capturas sirven para `/app` del sitio: reemplazar las de Clientes y Servicios por la de la agenda cuando estén.

---

## Antes de publicar, revisar en la app

El onboarding de iOS muestra "+1.200" (`OnboardingSplash.swift:43`) y "4.9/5" con testimonios (`OnboardingFlow.swift:101` y `:422`). Ninguno de los dos tiene fuente: la app tiene 0 calificaciones en App Store y la base no respalda el "+1.200". Apple puede rechazar una versión por calificaciones o testimonios que no son reales (guía 2.3.1). Está en `SEO_TODO.md`.
