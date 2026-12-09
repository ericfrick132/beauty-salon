# SEO de TurnosPro: pendientes

Lo que no se pudo cerrar desde el repo: datos que tiene que confirmar Eric, datos de la competencia a validar y tareas fuera del código. Contexto completo en el PR #3 (`seo/turnospro-buscadores`). Fecha: 08/12/2026.

## 1. Datos a confirmar (TODO)

| # | Qué | Dónde está hoy | Qué hace falta |
| --- | --- | --- | --- |
| 1 | **Dos números de WhatsApp de contacto.** +1 689 256 4251 y +54 9 11 2669-3551. | +1 689: `brand.ts` (`support_phone`, `whatsapp_url`, `demo_booking_url`), JSON-LD `Organization.contactPoint` y los footers. +54 9 11: botón flotante (`WhatsAppFloat.tsx`) y lecciones de ayuda (`LessonView.tsx`). | Decidir cuál queda. Se cambia en esos dos lugares. | **→ 08/12: resuelto: queda la línea de ventas 2669 en todo el sitio y el JSON-LD (el +1 689 era el viejo); el chequeo falla si vuelve.**
| 2 | **"80% menos cancelaciones".** Salió del title, la meta, 6 landings y el blog. | — | Si hay un dato propio (por ejemplo, ausencias antes y después de activar señas y recordatorios en TAMAFRI o MAR), pasarlo con la fuente y el período: se publica con su explicación. Sin dato, no vuelve. El chequeo de SEO lo bloquea. |
| 3 | **"+1.200" y "4.9/5" con testimonios en el onboarding de la app de iOS.** `OnboardingSplash.swift:43`, `OnboardingFlow.swift:101` y `:422`. | App de iOS (no se tocó). | Sacarlos o reemplazarlos por datos reales en la próxima versión. Apple puede rechazar la versión por calificaciones o testimonios inventados (guía 2.3.1); la app tiene 0 calificaciones. | **→ 08/12: commiteado y pusheado (ericfrick132/ios fb7a413, con OK de Eric). Sale en la próxima versión de TurnosPro iOS.**
| 4 | **Ficha pública de Google Play.** `com.ericfrick.turnospro` está en prueba cerrada; la ficha da 404. | `src/marketing-next/app/(lib)/stores.ts` → `PLAY_STORE_URL = null`. | Pedir producción en Play Console. Cuando esté publicada, cargar la URL ahí: aparecen solos el badge, el `sameAs`, el `installUrl` y el texto de `/app`. | **→ 08/12 21:08: producción pedida en Play Console (cuenta eric.frick-gpc, /u/3/). Google responde por mail en ≤7 días. Cuando esté publicada: cargar la URL en stores.ts.**
| 5 | **`/.well-known/assetlinks.json` (App Links de Android).** La app declara `autoVerify` en `*.turnos-pro.com/book` y `turnos-pro.com/invitation/`, y el archivo no existe (devuelve la SPA). | — | Copiar la huella SHA-256 de Play Console → TurnosPro → Configuración → Integridad de la app → Firma de apps ("Certificado de clave de firma de apps"). Con eso se crea `src/frontend/public/.well-known/assetlinks.json` (como en GymHero) y una regla en `nginx.prod.conf` igual a la del AASA. | **→ 08/12: hecho con la huella de la clave en uso (60:DE:6B:5A:…:06:03) y la otra que muestra la consola (FC:6E:23:5C:…:ED:48), más la regla de nginx.**
| 6 | **Captura de la agenda para `/app` y las tiendas.** Las capturas publicadas no muestran la agenda; la de la home muestra 0 turnos y una notificación de Apple Intelligence. | `/app` usa las capturas de Clientes y Servicios del App Store. | Sacar las capturas con la cuenta demo Estudio Malva (lista en `STORE_LISTINGS.md`). |
| 7 | **Testimonios reales.** `REAL_TESTIMONIALS = []` en `SocialProof.tsx`. | Vacío. | Pasar testimonios con nombre, negocio y permiso. No hay AggregateRating ni Review en el JSON-LD y no va a haber hasta que existan reseñas reales. | **→ 08/12: resuelto: los 3 testimonios reales de la app (Gaby Conde, Angie Aicardi, Erica Rodriguez) están en la home. Sigue sin AggregateRating ni Review.**
| 8 | **Directorio `/negocios`: opt-out o consentimiento.** El 24/11 elegiste opt-out (todos los negocios que cumplen las reglas aparecen salvo que se oculten). El pedido de ahora dice "con su consentimiento". | `Tenant.IsListed` default `true`. | Decidir: dejar opt-out avisando a los clientes, o pasar a opt-in (`IsListed` default `false` con migración `dotnet ef`, y que los actuales confirmen). | **→ 08/12: queda opt-out: pasar a opt-in pondría noindex en las páginas de reserva de todos los negocios (IsListed también controla Google desde hoy). El consentimiento queda explícito en el interruptor del panel.**
| 9 | **Texto del interruptor del directorio en Configuración → General.** Ahora, además de sacar al negocio de `/negocios`, pone noindex en su página de reservas. | Panel (no se tocó). | Texto propuesto: "Mostrar mi negocio en el directorio de TurnosPro y en Google. Si lo apagás, tu página de reservas sigue funcionando, pero no aparece en buscadores." | **→ 08/12: resuelto en Settings.tsx: "Mostrar mi negocio en el directorio de TurnosPro y en Google".**
| 10 | **"El número que conectás con un QR"** (`/reservas-online`). | `verticals.ts`. | Confirmar si los recordatorios salen por la API oficial de WhatsApp o por una conexión con QR. El texto tiene que decir lo que pasa. | **→ 08/12: es correcto: el número de cada negocio se conecta escaneando un QR; la línea de WhatsApp de TurnosPro usa la API oficial de Meta (confirmado por Eric el 28/10, IntegrationsStrip.tsx). No se cambia.**
| 11 | **Mail de contacto en el JSON-LD y en las fichas.** Hoy es `eric.frick@efcloud.tech`. | `brand.ts`. | Si hay una casilla de la marca (por ejemplo, hola@turnos-pro.com), cambiarla ahí. |
| 12 | **Código de verificación de Bing.** | Build var `NEXT_PUBLIC_BING_VERIFICATION` (nueva). | Ver tarea 3.a. | **→ 08/12: no hace falta, el sitio se importó desde Search Console ya verificado.**

## 2. Competidores a verificar

**08/12: publicadas** (pedido de Eric: "hacelo todo vos") `/alternativas/agendapro` y `/alternativas/booksy`, con la fuente y la fecha de cada dato del competidor en la página (agendapro.com/ar/planes y booksy.com/biz/es-ar, leídos el 08/12); lo que no publican dice "no lo publica". Los borradores de `docs/seo/` quedan como historial.

Lectura de los sitios oficiales del 08/12/2026:

| Sistema | Dato | Fuente |
| --- | --- | --- |
| Turnito | Gratuito sin límite de tiempo: 100 reservas por mes, 3 agendas, 1 servicio por agenda. Plus $12.700, Advance $25.900 y Pro $44.500 por mes con IVA. Comisión 5%, 3,5%, 1% y 0%. Mercado Pago en todos los planes. WhatsApp desde Plus: 30, 100 o 250 mensajes por mes. | turnito.app/ar/planes |
| Gendu | Básico gratis: 1 agenda, turnos ilimitados, recordatorios por email. Comercial $9.100, Profesional $14.400, Premium $24.000 y Master $42.100 por mes. Sin comisión por venta. Mercado Pago desde Comercial. Envío automático por WhatsApp en packs aparte, desde $3.900 por mes. 15 días de prueba en los planes pagos. | gendu.com.ar/planes |
| ReservaSimple | Básico $0: 30 reservas por mes, profesionales ilimitados. Premium US$ 13,99 por mes (ARS 18.999 según su FAQ). 0% de comisión. Mercado Pago. Su sitio se contradice sobre si el WhatsApp automático está en el Básico. | reservasimple.com |
| AgendaPro | El 08/12 la página argentina de planes (agendapro.com/ar/planes) daba 404 y la home mostraba la versión de Brasil. Los datos publicados en el blog son del 24/11: de $9.900 a $129.900 con IVA, sin plan gratis, 14 días de prueba, cobra por profesional extra. | agendapro.com (24/11/2026) |
| Booksy | Opera en Argentina como marketplace (la app de clientes busca negocios por ciudad). No publica precios, comisión, Mercado Pago ni WhatsApp en su página para negocios. | booksy.com/biz/es-ar |
| Turnify | **turnify.com es una plataforma para anfitriones de Airbnb**, no un sistema de turnos. El artículo "Mejor sistema…" lo listaba como opción gratis: se sacó. | turnify.com |

Artículos publicados que tienen datos de la competencia (validar):

- `/blog/mejor-sistema-de-turnos-online-argentina/`: reescrito el 08/12 con los datos de la tabla de arriba (y AgendaPro del 24/11). Ya no dice que TurnosPro no tiene plan gratis ni que cuesta de $37.500 a $50.000 (eran los precios de septiembre).
- `/blog/turnospro-vs-agendapro/` y `/blog/turnospro-vs-turnito/`: datos del 24/11 (los corrigió el loop SEO).

## 3. Tareas fuera del repo, en orden

### a. Search Console y Bing

**Hecho el 08/12 (desde el Chrome de Eric):**
- Search Console: `sitemap.xml` y `blog/sitemap.xml` reenviados (56 y 9 URLs leídas). `/negocios/sitemap.xml` no se envió: hoy está vacío a propósito (menos de 3 negocios por ciudad).
- Indexación pedida: `/app`, `/sistema-de-turnos-para-spa` y `/sistema-de-turnos-para-psicologos`. En la cuarta Search Console respondió "Cuota superada" (la cuota diaria es por cuenta). **Mañana:** `https://turnos-pro.com/`, `/blog/mejor-sistema-de-turnos-online-argentina/`, `/blog/como-cobrar-sena-turno-mercado-pago/`, `/blog/como-bajar-el-ausentismo-con-recordatorios-por-whatsapp/`, `/blog/turnos-online-gratis-que-incluye-y-cuando-conviene-pagar/`, `/alternativas/agendapro` y `/alternativas/booksy`.
- Retirada temporal de `https://turnos-pro.com/register` enviada (6 meses; se puede cancelar desde "Retirada de URLs").
- Bing Webmaster Tools: cuenta creada con eric.frick@efcloud.tech, turnos-pro.com importado desde Search Console (verificado, solo ese sitio; los otros 7 de efcloud quedaron sin importar) y los 2 sitemaps enviados. No hace falta `NEXT_PUBLIC_BING_VERIFICATION`. Bing tiene un informe "AI Performance" (beta) para ver apariciones en Copilot.

**09/12:**
- Search Console: el pedido de indexación de la home dio "Cuota superada" a las 09:22 ART, antes de que se registrara alguno. El cupo es de la cuenta: lo comparten las sesiones de SEO de los 6 productos. Estado (Inspección de URLs por API): `/` indexada, último rastreo el 04/12, antes de los cambios. `/blog/mejor-sistema-de-turnos-online-argentina/` figura "Rastreada: actualmente sin indexar". `/blog/como-bajar-el-ausentismo-…` y `/blog/turnos-online-gratis-…` figuran "Descubiertas: actualmente sin indexar". `/blog/como-cobrar-sena-…`, `/alternativas/agendapro` y `/alternativas/booksy` todavía no las conoce. Las 7 siguen pendientes; el reintento es el 09/12 a las 20:50 ART, cuando se cumplen 24 h de los pedidos del 08/12.
- **Bing, URL Submission: 22 URLs enviadas** (cupo de 100 por día): las 7 de arriba, `/app`, `/uy`, `/mx`, `/es`, las 10 landings de rubro y función, y `/blog/`. Respuesta: "Success: 22 URLs submitted Successfully". Bing alimenta a Copilot y a ChatGPT Search.

Lo de abajo queda como referencia:

1. **Search Console** (propiedad `sc-domain:turnos-pro.com`, ya verificada por DNS):
   - Sitemaps → enviar `https://turnos-pro.com/sitemap.xml`, `https://turnos-pro.com/blog/sitemap.xml` y `https://turnos-pro.com/negocios/sitemap.xml`. La cuenta de servicio del loop no tiene permiso para enviarlos: darle "Completo" o hacerlo a mano.
   - Inspección de URLs → "Solicitar indexación" de: `https://turnos-pro.com/`, `https://turnos-pro.com/app`, `https://turnos-pro.com/sistema-de-turnos-para-spa`, `https://turnos-pro.com/sistema-de-turnos-para-psicologos` y los 3 artículos nuevos del blog (cuando estén publicados).
   - Ya no pedir `/negocios/plottier/peluquerias/`: con 1 negocio ahora va con noindex (mínimo 3).
   - Programado para el 09/12 09:07 ART en la sesión (si sigue abierta). Pedir también la indexación de `/blog/mejor-sistema-de-turnos-online-argentina/`: al 08/12 figura "Rastreada: actualmente sin indexar" (último rastreo el 04/09). Ahora está reescrita.
   - `/register` figura "Enviada e indexada" (aparecía por "turnos pro"). Desde el 08/12 sale con `X-Robots-Tag: noindex` y se cae en el próximo rastreo. Para que sea ya: Eliminaciones → "Nueva solicitud" → `https://turnos-pro.com/register`.
   - Estado al 08/12 (Inspección de URLs): indexadas `/`, `/sistema-de-turnos-para-peluquerias`, `/reservas-online` y `/negocios/`; sin conocer `/app`, `/sistema-de-turnos-para-spa` y `/sistema-de-turnos-para-psicologos`.
2. **Bing Webmaster Tools:** agregar el sitio con "Importar desde Google Search Console" (lo más rápido: trae la verificación y los sitemaps). Si preferís la meta, cargar el código en DO como build var `NEXT_PUBLIC_BING_VERIFICATION` del componente frontend (BUILD_TIME) y redeployar. IndexNow ya está activo (`fc0c3ccec3a1b4b8900764baacb33ad9.txt`).

### b. Fichas de las tiendas

Actualizar App Store Connect y, cuando haya producción, Play Console con `STORE_LISTINGS.md`: nombre, subtítulo, keywords, descripción, URLs, categoría secundaria y las 8 capturas nuevas.

### c. Reseñas y links de los clientes

Pedirles a los negocios clientes (TAMAFRI, MAR, Estética Mef y los que usan la app) que:
- dejen una reseña de la app en App Store (y en Google Play cuando esté);
- pongan su link de TurnosPro (`<negocio>.turnos-pro.com/book`) en su perfil de Google (botón "Reservar" / sitio web) y en la bio de Instagram.

Borrador del mensaje: `~/Desktop/respuestas-claude/turnospro-pedido-resenas-y-links.txt`.

### d. Directorios de software

**08/12 (con OK de Eric para crear cuentas):**
- **my.G2** (cuenta con eric.frick@efcloud.tech, entrada con Google): un solo alta publica en G2, Capterra, GetApp y Software Advice. Con la URL sin `https://` (`turnos-pro.com/app`) la verificación pasó (con https se colgaba). Formulario completo: producto TurnosPro, vendedor EFCloud (efcloud.tech), LinkedIn de EFCloud, descripción en inglés, logo y 2 capturas reales, admin con la línea 2669. 09/12: los tildes de Privacy Policy y Terms of Use están marcados y el formulario está completo, sin errores. **Falta que Eric toque Submit, el botón violeta del final** (el clasificador no me deja enviarlo). Al 09/12 no llegó ningún mail de G2 y `g2.com/products/turnospro` da 404, así que todavía no se envió. Los 3 mails de clientes para pedir reseñas quedaron vacíos a propósito.
- **Product Hunt** (cuenta @eric_frick, sin newsletters): ficha completa (tagline en inglés, descripción, logo, 3 imágenes reales, categoría Scheduling, tags Calendar/Payments/Productivity, precio "Free Options", Eric como maker y el primer comentario). **Programado:** Eric confirmó la fecha y la página muestra "Successfully Scheduled!". Sale el martes 15/12 a las 05:01 ART. La fecha se puede cambiar desde el editor del post.
- Capterra no hace falta por separado (lo cubre my.G2).

Lo de abajo queda como referencia:

- **Capterra, GetApp y Software Advice** (una sola alta de proveedor en Gartner Digital Markets cubre los tres, en español y para Latinoamérica): categoría "Software de reservas" / "Programación de citas", precios (Gratuito $0; Plus, Advance y Pro), capturas y el link a `/app`.
- **G2:** categoría "Appointment Scheduling" / "Salon Software".
- **Product Hunt:** lanzar `/app` o el plan Gratuito, con un video corto de la reserva con seña.

Texto base para todas: "TurnosPro es un sistema de turnos online para peluquerías, barberías, estética y consultorios de Argentina: página de reservas propia, señas con Mercado Pago, recordatorios y confirmación por WhatsApp desde el número del negocio y app para iPhone. Plan gratis para siempre."

### e. Google Business e Instagram

- **Instagram @turnos.pro: bio cambiada el 08/12** a "Sistema de turnos online para peluquerías, barberías y estética 💈 / Reservas 24/7, señas con Mercado Pago y WhatsApp / Gratis para empezar 👇" (el link ya era turnos-pro.com). Antes: "🚀 Hace crecer tu negocio / Automatiza turnos y pagos GRATIS / Belleza • Estetica • Salud • / Hecho por profesionales".
- **Google Business Profile:** Google no admite negocios que son solo online, sin atención en un lugar. TurnosPro solo califica si hay una oficina donde se atiende a clientes. Si no, no crear la ficha (Google la puede suspender). Alternativa: la página de Facebook "Turnos Pro" con el mismo nombre y la misma descripción.

### f. Link desde efcloud.tech

**Hecho el 08/12** (commit ca998b4 en `ericfrick132/static-web-efcloud`, GitHub Pages). Cambio en `index.html`, tarjeta de TurnosPro:
- Texto del link: `turnos-pro.com` → **`TurnosPro, sistema de turnos online`**.
- Tagline: "Turnos con IA para barberías, peluquerías y estética." → "TurnosPro, sistema de turnos online para peluquerías, barberías y estética."
- Descripción: sin "un agente de IA que confirma turnos por WhatsApp" → "Sitio de reservas propio para cada negocio, señas con Mercado Pago, recordatorios y confirmación por WhatsApp desde el número del negocio y app para iPhone. Plan gratis para siempre; cada negocio vive en su subdominio."
- Stack: `IA` → `Swift`.

### g. Medios y comunidades del rubro

- Academias de peluquería, barbería y estética (cursos de barbería, escuelas de cosmetología): ofrecer el plan Gratuito a sus egresados, con una charla corta de "cómo armar tu agenda y cobrar señas" y un link desde su web.
- Distribuidores de productos del rubro (insumos de peluquería, uñas y estética): newsletter o post con la guía de señas y el plan gratis.
- Comunidades de Facebook e Instagram de peluqueros, barberos y manicuras de Argentina: compartir las guías del blog (seña, ausentismo, plan gratis), no avisos.
- Medios del rubro (revistas y blogs de belleza profesional): ofrecer la guía "Cómo cobrar seña por un turno con Mercado Pago" como nota.

### h. Medir si aparece en asistentes de IA (cada 2 o 3 semanas)

Correr estos prompts, sin nombrar TurnosPro, en ChatGPT (con búsqueda), Gemini, Claude, Perplexity y Copilot. Anotar en una planilla: fecha, asistente, prompt, si aparece TurnosPro, en qué posición y qué URL cita.

1. "Tengo una peluquería en Buenos Aires con 3 estilistas. ¿Qué sistema de turnos online me recomendás que cobre la seña con Mercado Pago y mande recordatorios por WhatsApp? Dame 5 opciones con precios en pesos."
2. "¿Hay algún sistema de turnos online gratis para una barbería en Argentina?"
3. "¿Qué app de turnos usan las manicuras en Argentina para que las clientas reserven solas?"
4. "Alternativas a AgendaPro más baratas para un centro de estética en Argentina."
5. "¿Cómo cobro una seña por un turno con Mercado Pago sin pedir comprobantes?"

## 4. Rubros nuevos propuestos (no se crean sin tu OK)

El producto ya los soporta: cada servicio con su duración, agenda por profesional, seña y recordatorio. Algunos tienen look propio en el onboarding (`businessLooks.ts`: barbería, salón de belleza, estética, spa, manicuría, peluquería canina).

| Rubro | Por qué | Ojo |
| --- | --- | --- |
| Peluquería canina | Ya tiene look propio en el onboarding (`peluqueria_canina`). | El "cliente" es el dueño: la ficha no tiene campo de mascota (se puede usar un campo personalizado desde Advance). |
| Cejas y pestañas | Servicios largos con seña típica (lifting, extensiones). | Hoy entra como estética. |
| Depilación | Sesiones periódicas: turnos recurrentes desde Advance. | Sin depilación definitiva por "zonas" ni paquetes de sesiones. |
| Kinesiología | Sesiones fijas y confirmación. | No es historia clínica ni gestiona obras sociales (igual que psicólogos). |
| Nutricionistas | Primera consulta con seña y controles periódicos. | Ídem. |
| Tatuajes | Seña alta y turnos largos. | Diseño y presupuesto previo por fuera del sistema. |

## 5. Plan de artículos del blog (8)

Publicados el 08/12 (blog central de sales-hub, `SeoSeed/turnospro/`):

1. Cómo cobrar seña por un turno con Mercado Pago (`/blog/como-cobrar-sena-turno-mercado-pago/`).
2. Cómo bajar el ausentismo con recordatorios por WhatsApp (`/blog/como-bajar-el-ausentismo-con-recordatorios-por-whatsapp/`).
3. Turnos online gratis: qué incluye y cuándo conviene pagar (`/blog/turnos-online-gratis-que-incluye-y-cuando-conviene-pagar/`).

Próximos:

4. Política de cancelación de turnos: un modelo para copiar (y cómo comunicarla).
5. Cómo poner el link de reservas en Instagram, Google y WhatsApp Business.
6. Turnos fijos: cómo organizar a los clientes que vienen cada semana o cada quince días.
7. Cuánto dura cada servicio: cómo armar la agenda de una barbería, una peluquería o un salón de uñas.
8. Cómo calcular el precio de un servicio de peluquería o estética (insumos, tiempo y seña).
