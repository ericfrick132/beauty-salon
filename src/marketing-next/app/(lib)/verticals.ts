import { verticalLinks, type VerticalLink } from '@/app/(lib)/vertical-links';

// Landings por vertical (SEO). Todo el copy sale de los hechos del producto que ya
// están en la landing (content.ts / BusinessTypes.tsx): no inventar funcionalidades.

export type VerticalSection = {
  h2: string;
  paragraphs?: string[];
  bullets?: string[];
  after?: string[];
};

export type VerticalContent = VerticalLink & {
  title: string;
  description: string;
  h1: string;
  eyebrow: string;
  intro: string[];
  sections: VerticalSection[];
  faqs: { q: string; a: string }[];
  datePublished: string;
  dateModified: string;
  /** 'feature' = landing de funcionalidad (no rubro): VerticalLanding usa títulos neutros y otro callout. */
  kind?: 'feature';
  /** Textos de VerticalLanding para landings 'feature' que no son la de señas (default: los de señas). */
  featureCopy?: { callout: string; pricingIntro: string; faqTitle: string };
  /** Landings de rubro: reemplaza la frase destacada del callout (default: la cifra de turnos por mes). */
  callout?: string;
};

export const verticals: VerticalContent[] = [
  {
    ...verticalLinks[0],
    title: 'Sistema de turnos para peluquerías | TurnosPro',
    description:
      'Sistema de turnos para peluquerías: turnos disponibles por estilista a la vista, señas con MercadoPago y recordatorios por WhatsApp. Gratis, sin tarjeta.',
    h1: 'Sistema de turnos para peluquerías',
    eyebrow: 'Peluquerías',
    intro: [
      'Si tu peluquería sigue anotando turnos en un cuaderno o contestando WhatsApp entre corte y corte, estás perdiendo horas de trabajo y clientas que no vuelven. TurnosPro es un sistema de turnos online pensado para peluquerías: tus clientas reservan solas las 24 horas desde tu propio sitio, eligen estilista y servicio, dejan una seña con MercadoPago y reciben recordatorios por WhatsApp.',
      'Vos ves todo en una agenda por profesional, con vista diaria, semanal y mensual, y te dedicás a lo que importa: cortar, teñir y atender bien a cada persona que se sienta en tu silla.',
    ],
    sections: [
      {
        h2: 'Una agenda por estilista, sin superposiciones',
        paragraphs: [
          'En una peluquería conviven varios profesionales con horarios distintos, servicios de duración muy diferente y clientas que siempre quieren "con la misma de la otra vez". Un sistema de turnos para peluquerías tiene que resolver eso sin que vos hagas malabares.',
          'En TurnosPro cada estilista tiene su propia agenda. Cargás sus horarios, los servicios que hace y cuánto dura cada uno. Cuando una clienta reserva, solo ve los huecos reales de la persona que eligió: no hay dobles reservas ni turnos de coloración metidos en un espacio de 20 minutos.',
        ],
        bullets: [
          'Vista diaria, semanal y mensual para cada profesional.',
          'Bloqueos de horario para almuerzos, cursos o días libres.',
          'Turnos recurrentes para las clientas que vienen cada dos o tres semanas.',
          'Disponibilidad en tiempo real: lo que ve la clienta es lo que tenés libre.',
          'Notificaciones en el momento ante cada reserva nueva.',
        ],
      },
      {
        h2: 'Turnos disponibles de tu peluquería, a la vista de tus clientas',
        paragraphs: [
          'La pregunta que más se repite en el WhatsApp de una peluquería es "¿qué turnos tenés disponibles?". Con TurnosPro la respuesta está en tu link de reservas: la clienta elige el servicio y el estilista, toca un día y ve solo los horarios libres, sin escribirte ni esperar a que le contestes entre una clienta y otra.',
          'Los turnos disponibles se calculan solos con el horario de cada estilista, la duración del servicio elegido y los turnos que ya están tomados. Si alguien reserva, ese horario deja de aparecer para el resto; si una clienta cancela, vuelve a quedar disponible para otra persona.',
        ],
        bullets: [
          'Horarios libres por estilista y por servicio: un color largo solo aparece donde entra entero.',
          'Lo que se reserva desaparece de la grilla en el momento, sin dobles turnos.',
          'Las cancelaciones devuelven el horario a la grilla de turnos disponibles.',
          'Funciona las 24 horas, también cuando la peluquería está cerrada.',
        ],
      },
      {
        h2: 'Señas con MercadoPago para cortar las ausencias',
        paragraphs: [
          'El problema número uno de una peluquería no es conseguir turnos, es que la gente venga. Un balayage de tres horas que se cae a último momento es una tarde de facturación perdida.',
          'Por eso TurnosPro integra señas con MercadoPago en el flujo de reserva. Vos decidís qué servicios exigen seña y de cuánto; la clienta paga desde el celular al reservar y el dinero entra en tu propia cuenta de MercadoPago (en el plan Pro, sin comisión de TurnosPro; en los demás planes la comisión por cobro va del 1% al 5%). Cuando hay plata de por medio, la gente avisa si no puede venir y el horario se libera para otra persona.',
          'La seña no garantiza que vengan todas, pero cambia la conversación: quien ya pagó avisa si no puede venir, y vos tenés tiempo de darle ese horario a otra clienta. Es la diferencia entre una agenda llena en papel y una agenda llena en la caja.',
        ],
      },
      {
        h2: 'Recordatorios y confirmación de turnos por WhatsApp',
        paragraphs: [
          'Tus clientas viven en WhatsApp, así que los recordatorios también. TurnosPro envía recordatorios y confirmaciones automáticas antes de cada turno, con la anticipación que vos elijas.',
          'Con el bot de confirmación, antes del turno el sistema le pregunta a cada clienta si viene, desde el número de WhatsApp de tu peluquería: responde 1 para confirmar o 2 para cancelar, y también entiende respuestas como "dale" o "no puedo". Si cancela, el horario se libera solo para otra reserva. Los recordatorios y el bot vienen incluidos desde el plan Plus, con 30 mensajes por mes en Plus, 100 en Advance y 250 en Pro.',
        ],
        bullets: [
          'Recordatorio automático antes del turno.',
          'Confirmación con un simple "1" o "2" que el bot interpreta.',
          'Si la clienta cancela, el hueco queda libre para otra reserva.',
          'Todo sale de tu propio número de WhatsApp, no de un número genérico.',
        ],
      },
      {
        h2: 'Catálogo de servicios con precios: corte, color y tratamientos',
        paragraphs: [
          'Una peluquería vende decenas de servicios distintos: corte, color raíz, balayage, alisado, nutrición, brushing, peinado para eventos. Cada uno con su precio y su duración. Si la clienta no los ve claros antes de reservar, te va a preguntar por WhatsApp igual.',
          'En TurnosPro armás tu catálogo de servicios con precios, duraciones y qué especialista lo hace. Tu sitio de reservas lo muestra ordenado y actualizado: si subís el precio del color, se actualiza en el momento. Y como el catálogo ya define la duración, la agenda nunca queda corta para un servicio largo.',
        ],
      },
      {
        h2: 'Reservas desde Instagram y WhatsApp, sin apps para tus clientas',
        paragraphs: [
          'Tu web de turnos tiene tu marca, tu logo y tus colores, y funciona en cualquier celular sin descargar nada. Ponés el link en la bio de Instagram, en el estado de WhatsApp y en tu Google; la clienta entra, elige servicio, estilista y horario, paga la seña y listo. Nadie tiene que crearse una cuenta ni instalar una app.',
          'Vos tenés la app de TurnosPro para iPhone para mirar la agenda desde el sillón, y el panel web con reportes de ocupación, facturación por profesional y métricas.',
        ],
      },
      {
        h2: 'Qué tiene que tener un sistema de turnos para peluquerías',
        paragraphs: [
          'Si estás comparando sistemas de turnos para tu peluquería, no alcanza con un calendario donde la gente anote su nombre. Antes de elegir, fijate que resuelva esto:',
        ],
        bullets: [
          'Agenda por estilista: que cada profesional tenga sus horarios y la clienta elija con quién atenderse.',
          'Duración por servicio: que un color o un alisado bloquee el tiempo real y no se pise con el turno siguiente.',
          'Señas online: que la clienta pague una parte al reservar y la plata entre en tu cuenta, no en la del sistema.',
          'Recordatorios por WhatsApp: que salgan solos, desde tu número, y que la confirmación o la cancelación se refleje en la agenda.',
          'Reserva sin app ni registro: que la clienta reserve desde el link de tu Instagram en un par de toques.',
          'Precios claros y sin permanencia: que sepas cuánto pagás por mes y puedas irte cuando quieras.',
        ],
        after: [
          'TurnosPro cumple todos estos puntos. Arrancás gratis y, cuando tu peluquería crece, el plan Advance suma reservas y agendas ilimitadas para todo tu equipo.',
        ],
      },
      {
        h2: 'Cómo arranca una peluquería con TurnosPro',
        paragraphs: [
          'La puesta a punto lleva unos 15 minutos y no necesitás a nadie técnico:',
        ],
        bullets: [
          'Creás tu cuenta gratis con tu email.',
          'Cargás tus estilistas, horarios y el catálogo de servicios con precios.',
          'Activás señas con tu cuenta de MercadoPago y los recordatorios por WhatsApp.',
          'Compartís el link de tu web de turnos en Instagram y WhatsApp.',
          'Desde Plus, prendés el bot de confirmación y dejás de confirmar turnos a mano.',
        ],
        after: [
          'Tenés soporte prioritario en la puesta en marcha y después. Arrancás en el plan Gratuito, sin tarjeta y para siempre, y te pasás de plan cuando lo necesitás.',
        ],
      },
    ],
    faqs: [
      {
        q: '¿Puedo tener una agenda distinta para cada estilista?',
        a: 'Sí. Cada profesional tiene su propia agenda con sus horarios, servicios y bloqueos. Tus clientas eligen con quién atenderse y solo ven los huecos reales de esa persona, en vista diaria, semanal o mensual.',
      },
      {
        q: '¿Cómo ven mis clientas los turnos disponibles de la peluquería?',
        a: 'Entran a tu link de reservas (el de tu Instagram o tu WhatsApp), eligen servicio y estilista y ven los horarios libres de cada día, calculados con la duración del servicio y los turnos ya tomados. Reservan ahí mismo, sin registrarse ni descargar una app.',
      },
      {
        q: '¿Cómo funcionan las señas para una peluquería?',
        a: 'Elegís qué servicios exigen seña y de cuánto. Al reservar, la clienta paga con MercadoPago y el dinero entra directo en tu cuenta. TurnosPro no cobra por turno: según el plan se descuenta una comisión del cobro online (5% en Gratuito, 2% en Plus, 1% en Advance, 0% en Pro).',
      },
      {
        q: '¿Los recordatorios salen de mi propio número de WhatsApp?',
        a: 'Sí. Los recordatorios y el bot de confirmación salen desde el número de WhatsApp de tu peluquería, que conectás con un QR, con tu nombre y tu tono. Vienen incluidos desde el plan Plus; el plan Gratuito no incluye WhatsApp.',
      },
      {
        q: '¿Mis clientas necesitan descargar una app para reservar?',
        a: 'No. Reservan desde tu web de turnos, en cualquier celular, sin registrarse ni instalar nada. La app para iPhone es para vos, para gestionar la agenda.',
      },
      {
        q: '¿Hay un sistema de turnos gratis para peluquerías?',
        a: 'Sí. TurnosPro tiene un plan Gratuito para siempre, sin tarjeta: 100 reservas por mes, hasta 3 agendas, cobros con MercadoPago y transferencia y panel de métricas, con 5% de comisión por cobro online. Cuando necesitás más estilistas, servicios o recordatorios, te pasás a Plus, Advance o Pro desde el panel.',
      },
      {
        q: '¿Cuánto cuesta un sistema de turnos para peluquerías?',
        a: 'Hay un plan Gratuito para siempre, sin tarjeta, con 100 reservas por mes; los planes pagos cuestan $8.000 (Plus), $18.000 (Advance) y $30.000 (Pro) por mes, precio final en pesos, y no tienen permanencia.',
      },
    ],
    datePublished: '2026-09-03',
    dateModified: '2026-12-08',
  },
  {
    ...verticalLinks[1],
    title: 'Sistema de turnos para barberías | TurnosPro',
    description:
      'Turnos cortos, muchos por día y reservas desde Instagram o WhatsApp. Agenda online, señas con MercadoPago y recordatorios para tu barbería.',
    h1: 'Sistema de turnos para barberías',
    eyebrow: 'Barberías',
    intro: [
      'Una barbería vive de volumen: cortes de 30 o 40 minutos, uno atrás del otro, todo el día. Cada hueco vacío es plata que no vuelve, y cada cliente que se olvidó de venir te rompe la tarde. TurnosPro es un sistema de turnos online hecho para ese ritmo: reservas 24/7 desde tu link de Instagram o WhatsApp, agenda por barbero, señas con MercadoPago y recordatorios automáticos para que el sillón no quede vacío.',
      'Lo configurás en 15 minutos, gratis y sin tarjeta, y desde ese momento tus clientes sacan turno solos mientras vos cortás.',
    ],
    sections: [
      {
        h2: 'Turnos cortos, muchos por día, cero superposiciones',
        paragraphs: [
          'Un sistema de turnos para barberías tiene que aguantar veinte o treinta reservas diarias por barbero sin confundirse. En TurnosPro cada servicio tiene su duración exacta: corte, corte y barba, perfilado, afeitado clásico o diseño. La agenda arma los huecos con esa duración y muestra al cliente solo los horarios que realmente están libres.',
          'Si un barbero se toma el mediodía o falta un día, lo bloqueás en dos toques y esos horarios desaparecen del sitio. Si un cliente viene cada dos semanas, desde el plan Advance le dejás un turno recurrente y no tiene que reservar de nuevo.',
        ],
        bullets: [
          'Agenda independiente por barbero con vista diaria, semanal y mensual.',
          'Bloqueos de horario, y turnos recurrentes desde el plan Advance.',
          'Disponibilidad en tiempo real: sin dobles reservas.',
          'Notificaciones en el momento cada vez que entra una reserva.',
          'Reservas online ilimitadas desde el plan Advance.',
        ],
      },
      {
        h2: 'Reservas desde Instagram y WhatsApp, sin contestar mensajes',
        paragraphs: [
          'La mayoría de los clientes de una barbería llegan por Instagram o por el estado de WhatsApp. El problema es que reservar por mensaje es lento: preguntan, esperan, vos contestás entre cliente y cliente, y a veces el horario ya se fue.',
          'Con TurnosPro publicás tu propio sitio de reservas, con tu marca y tus colores, y ponés el link en la bio, en el estado y en el perfil de Google. El cliente entra, elige barbero, servicio y horario, y listo. Nada de descargar apps ni crearse cuentas. Vos solo ves la reserva aparecer en tu agenda.',
        ],
      },
      {
        h2: 'Cobros y señas con MercadoPago',
        paragraphs: [
          'Cuando un turno de 30 minutos se pierde, no hay forma de recuperarlo. Por eso muchas barberías cobran una seña o el corte completo por adelantado, y TurnosPro lo hace automático: activás cobros con tu propia cuenta de MercadoPago, decidís qué servicios piden seña y de cuánto, y el cliente paga desde el celular al reservar.',
          'La plata entra en tu cuenta de MercadoPago, no pasa por TurnosPro, y no pagás por turno: la comisión por cobro online baja según el plan, hasta 0% en Pro. Con la seña puesta, el que no puede venir avisa, y el horario se libera para el siguiente.',
        ],
        bullets: [
          'Seña parcial o pago completo, según el servicio.',
          'Cobros directo en tu cuenta de MercadoPago.',
          'Comisión por cobro online de 5% a 0%, según el plan.',
          'El turno queda tomado recién cuando entra la seña.',
        ],
      },
      {
        h2: 'Recordatorios por WhatsApp y un bot que confirma solo',
        paragraphs: [
          'Con tantos turnos por día, confirmar uno por uno es imposible. TurnosPro manda recordatorios y confirmaciones por WhatsApp de forma automática, con la anticipación que elijas.',
          'Y para que nadie de tu equipo toque el teléfono, prendés el bot de confirmación: le pregunta a cada cliente desde el número de WhatsApp de la barbería si viene, responde 1 para confirmar o 2 para cancelar (también entiende "dale" o "no puedo") y el turno queda confirmado o cancelado en tu agenda. Si cancela, el horario vuelve a estar disponible para otro corte. Viene incluido desde el plan Plus, junto con los recordatorios.',
        ],
      },
      {
        h2: 'Catálogo de servicios con precios claros',
        paragraphs: [
          'Corte, corte y barba, barba sola, afeitado con toalla caliente, diseño, color: cada servicio con su precio, su duración y qué barbero lo hace. El catálogo se ve en tu sitio de reservas, así el cliente sabe qué va a pagar antes de sentarse, y la agenda sabe cuánto va a durar.',
          'Con los reportes y métricas ves qué barbero factura más, qué días se llenan y qué servicios conviene empujar.',
        ],
      },
      {
        h2: 'Cómo arranca una barbería con TurnosPro',
        bullets: [
          'Creás tu cuenta con tu email y entrás directo al plan Gratuito, sin tarjeta.',
          'Cargás barberos, horarios y servicios con precios y duración.',
          'Conectás tu cuenta de MercadoPago para señas o cobros completos.',
          'Ponés el link de tu sitio en Instagram, WhatsApp y Google.',
          'Desde Plus, activás los recordatorios y el bot de confirmación por WhatsApp.',
        ],
        after: [
          'Todo el proceso lleva unos 15 minutos y tenés soporte prioritario durante la puesta en marcha. Además, con la app para iPhone gestionás la agenda desde donde estés.',
        ],
      },
    ],
    faqs: [
      {
        q: '¿Sirve para una barbería con varios barberos?',
        a: 'Sí. Cada barbero tiene su propia agenda, sus horarios y sus servicios. El cliente elige con quién cortarse y solo ve los horarios libres de esa persona. No pagás por barbero: el plan Gratuito incluye hasta 3 agendas, Plus hasta 5, y Advance y Pro, ilimitadas.',
      },
      {
        q: '¿Puedo cobrar el corte completo por adelantado?',
        a: 'Sí. Configurás, servicio por servicio, si pedís una seña parcial o el pago completo. Se cobra con tu cuenta de MercadoPago al momento de reservar; la comisión por cobro online va de 5% en Gratuito a 0% en Pro.',
      },
      {
        q: '¿Mis clientes tienen que instalar algo para reservar?',
        a: 'No. Reservan desde el link de tu sitio de turnos, en cualquier celular, sin registrarse ni descargar apps. Vos gestionás desde el panel web o la app para iPhone.',
      },
      {
        q: '¿Hay límite de turnos por mes?',
        a: 'Depende del plan: Gratuito incluye 100 reservas por mes y Plus 200. Advance y Pro tienen reservas online ilimitadas, algo clave para una barbería con muchos turnos cortos por día.',
      },
      {
        q: '¿Cuánto cuesta y hay permanencia?',
        a: 'Hay un plan Gratuito para siempre, sin tarjeta, con 100 reservas por mes; los planes pagos cuestan $8.000 (Plus), $18.000 (Advance) y $30.000 (Pro) por mes, precio final en pesos. No hay permanencia: cambiás de plan o cancelás cuando quieras.',
      },
    ],
    datePublished: '2026-09-03',
    dateModified: '2026-12-08',
  },
  {
    ...verticalLinks[2],
    title: 'Sistema de turnos para centros de estética | TurnosPro',
    description:
      'Tratamientos largos, señas obligatorias con MercadoPago, recordatorios por WhatsApp y agenda por profesional. Empezá gratis con TurnosPro.',
    h1: 'Sistema de turnos para centros de estética',
    eyebrow: 'Centros de estética',
    intro: [
      'En un centro de estética un turno no es un corte de 30 minutos: es una limpieza facial de una hora, una sesión de depilación definitiva, un tratamiento corporal que ocupa la cabina toda la tarde. Cuando esa clienta no aparece, la pérdida es grande. TurnosPro es un sistema de turnos online para centros de estética que resuelve justo eso: señas obligatorias con MercadoPago, recordatorios y confirmación por WhatsApp, y una agenda por profesional que nunca se superpone.',
      'Tus clientas reservan solas las 24 horas desde tu propio sitio, con tu marca. Vos dejás de perseguir confirmaciones y llenás la agenda con turnos que se cumplen.',
    ],
    sections: [
      {
        h2: 'Señas obligatorias para tratamientos largos',
        paragraphs: [
          'La regla es simple: cuanto más largo y más caro es el tratamiento, más te duele una ausencia. Un sistema de turnos para centros de estética tiene que permitirte exigir una seña antes de bloquear una cabina por dos horas.',
          'En TurnosPro definís, servicio por servicio, si la reserva requiere seña y de qué monto. La clienta paga con MercadoPago desde el celular en el mismo momento en que reserva; si no paga, el turno no se confirma. El dinero va directo a tu cuenta de MercadoPago y TurnosPro no cobra por turno: la comisión por cobro online baja según el plan, hasta 0% en Pro.',
          'Con la seña paga, la clienta que no puede venir avisa antes, y el recordatorio por WhatsApp le da la oportunidad de hacerlo a tiempo. Para una esteticista, eso es la diferencia entre una agenda que parece llena y una que factura.',
        ],
      },
      {
        h2: 'Agenda por profesional, con la duración de cada tratamiento',
        paragraphs: [
          'En un centro de estética cada profesional tiene su especialidad: una hace faciales, otra depilación, otra masajes. Y cada tratamiento dura distinto. La agenda tiene que respetar las dos cosas.',
          'TurnosPro te da una agenda por profesional con vista diaria, semanal y mensual, donde cada servicio ocupa exactamente el tiempo que dura. Cargás bloqueos para limpieza de cabina, capacitaciones o descansos y, desde el plan Advance, turnos recurrentes para las sesiones que se repiten, como los planes de depilación o los tratamientos en varias etapas. TurnosPro no reserva cabinas ni equipos por separado: la agenda es por profesional.',
        ],
        bullets: [
          'Duración real por tratamiento: nada de encajar una hora y media en un hueco de 45 minutos.',
          'Bloqueos de horario por profesional.',
          'Turnos recurrentes para sesiones periódicas, desde Advance.',
          'Disponibilidad en tiempo real en tu sitio de reservas.',
        ],
      },
      {
        h2: 'Recordatorios y confirmación automática por WhatsApp',
        paragraphs: [
          'Aunque haya seña, el recordatorio sigue siendo clave: la clienta reservó hace tres semanas y ya no se acuerda del horario. TurnosPro envía recordatorios y confirmaciones por WhatsApp de forma automática, con la anticipación que vos elijas.',
          'Con el bot de confirmación, además, el sistema le pregunta a cada clienta si viene, desde el número de WhatsApp de tu centro: responde 1 para confirmar o 2 para cancelar, y también entiende respuestas como "dale" o "no puedo". Si cancela, el horario se libera para otra persona. Los recordatorios y el bot vienen incluidos desde el plan Plus, y vos no intervenís.',
        ],
      },
      {
        h2: 'Catálogo de tratamientos con precios y especialistas',
        paragraphs: [
          'Limpieza facial profunda, peeling, radiofrecuencia, depilación definitiva por zona, masajes reductores, drenaje linfático, uñas esculpidas, pestañas. Cada uno con su precio, su duración y quién lo hace. Cuando el catálogo está claro en tu sitio de reservas, la clienta reserva sin preguntarte nada por WhatsApp y llega sabiendo qué va a pagar.',
          'El catálogo también le dice a la agenda cuánto dura cada cosa, así que no hay riesgo de que un tratamiento largo quede metido en un hueco corto. Y si cambiás precios, se actualizan en el momento.',
        ],
      },
      {
        h2: 'Tu propio sitio de reservas, con tu marca',
        paragraphs: [
          'TurnosPro no es un directorio donde tu centro aparece al lado de la competencia. Es tu web de turnos, con tu logo y tus colores, que funciona en cualquier celular sin descargar nada. La compartís en Instagram, WhatsApp y Google, y las reservas entran a tu agenda con notificación en el momento.',
          'Vos gestionás desde el panel web o la app para iPhone, con historial de cada clienta, reportes de ocupación y facturación por profesional, y soporte prioritario cuando lo necesites.',
        ],
      },
      {
        h2: 'Cómo arranca un centro de estética con TurnosPro',
        bullets: [
          'Creás tu cuenta con tu email y entrás directo al plan Gratuito, sin tarjeta.',
          'Cargás profesionales, horarios y el catálogo de tratamientos con duración y precio.',
          'Definís qué tratamientos exigen seña y conectás tu cuenta de MercadoPago.',
          'Desde Plus, activás los recordatorios y el bot de confirmación por WhatsApp.',
          'Compartís el link de tu sitio de reservas y empezás a recibir turnos.',
        ],
        after: [
          'La puesta a punto lleva unos 15 minutos. No hay permanencia: empezás gratis, cambiás de plan cuando quieras y cancelás sin trámites.',
        ],
      },
    ],
    faqs: [
      {
        q: '¿Puedo exigir seña solo en algunos tratamientos?',
        a: 'Sí. La seña se configura servicio por servicio: podés pedirla en los tratamientos largos o caros y dejar sin seña los cortos. El monto también lo definís vos.',
      },
      {
        q: '¿La agenda respeta la duración real de cada tratamiento?',
        a: 'Sí. Cada servicio del catálogo tiene su duración y la agenda arma los huecos con ese tiempo, por profesional. Tus clientas solo ven horarios donde el tratamiento entra completo.',
      },
      {
        q: '¿Los recordatorios y la confirmación salen de mi número?',
        a: 'Sí. Los recordatorios y el bot de confirmación salen desde el número de WhatsApp de tu centro, que conectás con un QR, con tu nombre y tu tono. Vienen incluidos desde el plan Plus; el plan Gratuito no incluye WhatsApp.',
      },
      {
        q: '¿Sirve para tratamientos en varias sesiones?',
        a: 'Sí. Podés cargar turnos recurrentes para planes de depilación definitiva, tratamientos corporales o cualquier servicio que se repita cada cierto tiempo.',
      },
      {
        q: '¿Cuánto cuesta TurnosPro para un centro de estética?',
        a: 'Hay un plan Gratuito para siempre, sin tarjeta, con 100 reservas por mes; los planes pagos cuestan $8.000 (Plus), $18.000 (Advance) y $30.000 (Pro) por mes, precio final en pesos, y no tienen permanencia. Advance y Pro incluyen reservas ilimitadas.',
      },
    ],
    datePublished: '2026-09-03',
    dateModified: '2026-12-08',
  },
  {
    ...verticalLinks[3],
    title: 'Sistema de turnos para consultorios | TurnosPro',
    description:
      'Agenda online para psicólogos, nutricionistas y kinesiólogos: turnos recurrentes, confirmación automática por WhatsApp e historial de cada paciente.',
    h1: 'Sistema de turnos para consultorios',
    eyebrow: 'Consultorios',
    intro: [
      'Si atendés en un consultorio, sabés que el trabajo no termina con la sesión: hay que agendar la próxima, recordarle al paciente, confirmar la noche anterior y reacomodar todo cuando alguien cancela. TurnosPro es un sistema de turnos online para consultorios de psicólogos, nutricionistas, kinesiólogos y otros profesionales de la salud: reservas 24/7 desde tu propio sitio, turnos recurrentes, confirmación automática por WhatsApp e historial de turnos de cada paciente.',
      'Se configura en 15 minutos, gratis y sin tarjeta. Funciona tanto para un profesional solo como para un consultorio con varios especialistas.',
    ],
    sections: [
      {
        h2: 'Turnos recurrentes para pacientes que vienen todas las semanas',
        paragraphs: [
          'En psicología, nutrición o kinesiología la mayoría de los pacientes repiten: el mismo día, a la misma hora, semana tras semana. Un sistema de turnos para consultorios tiene que hacer eso en un solo paso, no obligarte a cargar cada sesión a mano.',
          'En TurnosPro, desde el plan Advance, creás el turno recurrente una vez y la agenda lo repite con la frecuencia que definas. Si el paciente necesita cambiar una sesión puntual, la movés sin romper la serie. Y si se da de alta o pausa el tratamiento, cortás la recurrencia y esos horarios quedan libres para pacientes nuevos.',
        ],
        bullets: [
          'Turnos recurrentes semanales o con la frecuencia que elijas, desde el plan Advance.',
          'Vista diaria, semanal y mensual por profesional.',
          'Bloqueos de horario para supervisiones, cursos o vacaciones.',
          'Disponibilidad en tiempo real en tu sitio de reservas.',
        ],
      },
      {
        h2: 'Confirmación automática por WhatsApp, sin perseguir a nadie',
        paragraphs: [
          'Confirmar turnos a mano la noche anterior es una de las tareas que más tiempo le roban a un profesional de la salud. TurnosPro manda recordatorios y confirmaciones por WhatsApp de forma automática, con la anticipación que vos elijas: el día anterior, unas horas antes o ambos.',
          'Con el bot de confirmación, el sistema le pregunta a cada paciente si viene, desde el número de WhatsApp de tu consultorio: responde 1 para confirmar o 2 para cancelar, y también entiende respuestas como "dale" o "no puedo". Si confirma, queda marcado en tu agenda; si cancela, el horario se libera y otro paciente lo puede reservar. Los recordatorios y el bot vienen incluidos desde el plan Plus, con tu nombre y tu tono, sin que intervengas.',
        ],
      },
      {
        h2: 'Historial de turnos de cada paciente',
        paragraphs: [
          'En el plan Pro, TurnosPro guarda el historial de turnos y las preferencias de cada paciente, con la comunicación centralizada en un solo lugar: cuándo vino, qué servicio tomó, si confirmó o canceló, si dejó seña. Eso te sirve para ver rápido quién falta seguido, quién está al día y cuándo fue la última sesión.',
          'Aclaración importante: TurnosPro es un sistema de gestión de turnos, no una historia clínica. Los datos de cada consultorio están aislados de los demás negocios y solo los ve el equipo que vos autorizás, según su rol.',
        ],
      },
      {
        h2: 'Señas con MercadoPago para reducir ausencias',
        paragraphs: [
          'Muchos consultorios ya cobran la sesión por adelantado o piden una seña para la primera consulta. TurnosPro lo integra en la reserva: activás cobros con tu propia cuenta de MercadoPago, elegís qué servicios piden seña y el paciente paga desde el celular al reservar. La plata entra en tu cuenta y TurnosPro no cobra por turno: la comisión por cobro online va de 5% en Gratuito a 0% en Pro.',
          'Con la seña paga y la confirmación por WhatsApp, el paciente que no puede venir lo avisa antes y el horario se libera para otro. Para un consultorio con turnos de 45 o 60 minutos, cada ausencia evitada es una sesión más facturada.',
        ],
      },
      {
        h2: 'Tu sitio de reservas y tu catálogo de prestaciones',
        paragraphs: [
          'Publicás tu propia web de turnos, con tu nombre y tu marca, donde el paciente elige el profesional, la prestación y el horario. Primera consulta, sesión de seguimiento, consulta nutricional, sesión de kinesiología, evaluación: cada una con su duración y, si querés, su precio.',
          'Compartís el link por WhatsApp, Instagram o Google. El paciente reserva sin registrarse ni instalar nada, y vos recibís la notificación en el momento. Gestionás desde el panel web o la app para iPhone, y con los reportes ves ocupación y facturación por profesional.',
        ],
        bullets: [
          'Catálogo de prestaciones con duración y precio.',
          'Varios profesionales bajo la misma cuenta, y varias sedes en el plan Pro.',
          'Notificaciones en tiempo real ante cada reserva.',
          'Reportes de ocupación y facturación.',
        ],
      },
      {
        h2: 'Cómo arranca un consultorio con TurnosPro',
        bullets: [
          'Creás tu cuenta con tu email y entrás directo al plan Gratuito, sin tarjeta.',
          'Cargás profesionales, horarios y prestaciones con su duración.',
          'Definís turnos recurrentes para los pacientes que ya tenés.',
          'Desde Plus, activás los recordatorios y el bot de confirmación por WhatsApp.',
          'Compartís el link de tu sitio y empezás a recibir reservas.',
        ],
        after: [
          'Tenés soporte prioritario en la puesta en marcha. No hay permanencia: empezás gratis, cambiás de plan en un clic y cancelás cuando quieras.',
        ],
      },
    ],
    faqs: [
      {
        q: '¿Puedo cargar un turno fijo semanal para un paciente?',
        a: 'Sí, desde el plan Advance. Creás el turno recurrente una sola vez, con la frecuencia que quieras, y la agenda lo repite. Podés mover una sesión puntual sin afectar el resto o cortar la serie cuando el paciente termina el tratamiento.',
      },
      {
        q: '¿La confirmación por WhatsApp es automática?',
        a: 'Sí, desde el plan Plus. TurnosPro envía el recordatorio antes de cada turno y el bot de confirmación le pregunta al paciente si viene: responde 1 o 2 y el turno queda confirmado o liberado en tu agenda, sin que intervengas.',
      },
      {
        q: '¿TurnosPro reemplaza la historia clínica?',
        a: 'No. TurnosPro gestiona turnos, recordatorios, señas y, en el plan Pro, el historial de turnos de cada paciente. No es una historia clínica ni reemplaza tu sistema de registros clínicos.',
      },
      {
        q: '¿Sirve para un consultorio con varios profesionales?',
        a: 'Sí. Cada profesional tiene su agenda, sus horarios y sus prestaciones. El paciente elige con quién atenderse y ve solo los horarios libres de esa persona. En el plan Pro también podés cargar más de una sede.',
      },
      {
        q: '¿Cuánto cuesta un sistema de turnos para consultorios?',
        a: 'Hay un plan Gratuito para siempre, sin tarjeta, con 100 reservas por mes; los planes pagos cuestan $8.000 (Plus), $18.000 (Advance) y $30.000 (Pro) por mes, precio final en pesos, y no tienen permanencia.',
      },
    ],
    datePublished: '2026-09-03',
    dateModified: '2026-12-08',
  },
  {
    // Rubro uñas/manicura (keyword-map A, 03/11). Hechos: límites y precios de /api/subscription-plans y
    // PlanEntitlementService (Gratuito: 1 servicio por agenda); seña por servicio en % o monto fijo y a quién
    // se le pide (Service.RequiresDeposit/DepositPolicy, ver landing de señas); recurrentes desde Advance y
    // ficha e historial de clientes en Pro (planes de content.ts). Sin cifras de clientes ni de ausencias.
    ...verticalLinks[4],
    title: 'Sistema de turnos para uñas y manicura | TurnosPro',
    description:
      'Agenda online para manicuras y salones de uñas: cada servicio con su duración, seña con Mercado Pago al reservar y recordatorios por WhatsApp. Empezá gratis.',
    h1: 'Sistema de turnos para manicuras y salones de uñas',
    eyebrow: 'Uñas y manicura',
    callout: 'Lo armás en un rato y arrancás gratis, sin tarjeta.',
    intro: [
      'Si trabajás con uñas, tu agenda tiene un problema propio: un esmaltado semipermanente, un kapping, unas esculpidas y un retiro no duran lo mismo, y las clientas te escriben por WhatsApp a cualquier hora, justo cuando tenés las manos ocupadas. TurnosPro es un sistema de turnos online para manicuras y salones de uñas: tus clientas reservan solas desde tu link, eligen el servicio y la manicura, la agenda bloquea el tiempo real de cada trabajo y, si querés, pagan una seña con Mercado Pago al reservar.',
      'Sirve igual si atendés sola en tu casa o si tenés un salón con varias manicuras. Te registrás con tu mail, sin tarjeta, y en el día ya tenés tu link de turnos para la bio de Instagram.',
    ],
    sections: [
      {
        h2: 'Cada servicio con su duración, para que la agenda no se pise',
        paragraphs: [
          'El error más común de la agenda en papel o en el chat es meter unas esculpidas en el hueco de un esmaltado y terminar atrasada toda la tarde. En TurnosPro cargás tu menú de servicios con la duración y el precio de cada uno: esmaltado tradicional, semipermanente, kapping, esculpidas, service o mantenimiento, retiro, pedicura, nail art.',
          'Cuando una clienta reserva, solo ve los horarios donde ese servicio entra completo. Si una esculpida te lleva dos horas, la agenda le ofrece únicamente los huecos de dos horas libres. Y si cambiás un precio, se actualiza en el momento en tu página de reservas.',
        ],
        bullets: [
          'Agenda por manicura, con vista diaria, semanal y mensual.',
          'Bloqueos de horario para el almuerzo, un curso o un día libre.',
          'Disponibilidad en tiempo real: dos clientas no pueden tomar el mismo turno.',
          'Aviso en el momento cada vez que entra una reserva.',
        ],
      },
      {
        h2: 'Reservas desde Instagram y WhatsApp, sin contestar cada mensaje',
        paragraphs: [
          'La mayoría de las clientas de un salón de uñas llegan por Instagram: ven un trabajo, te escriben "¿tenés turno el jueves?" y empieza el ida y vuelta. Con TurnosPro ponés el link de tu página de reservas en la bio, en el estado de WhatsApp y en tu perfil de Google. La clienta entra, elige el servicio, la manicura y el horario, deja sus datos y listo: no tiene que descargar una app ni crearse una cuenta.',
          'Vos ves la reserva en tu agenda y seguís trabajando. Los mensajes de WhatsApp quedan para las consultas que de verdad necesitan tu respuesta, como un diseño especial.',
        ],
      },
      {
        h2: 'Seña con Mercado Pago para los turnos largos',
        paragraphs: [
          'Unas esculpidas que se caen a último momento son dos horas que ya no vendés. Por eso podés pedir una seña al reservar: la clienta paga con Mercado Pago desde el celular, el turno se confirma solo cuando el pago se aprueba y la plata entra directo en tu cuenta.',
          'La seña se configura servicio por servicio. Podés pedirla solo en los trabajos largos y dejar sin seña el esmaltado común, y elegir si es un porcentaje del precio o un monto fijo. También decidís a quién se la pedís: a todas, solo a las clientas nuevas o solo a los turnos que se reservan con muchos días de anticipación.',
        ],
        bullets: [
          'Seña en porcentaje o monto fijo, por servicio.',
          'Cobro con tu propia cuenta de Mercado Pago.',
          'Comisión por cobro online de 5% en Gratuito, 2% en Plus, 1% en Advance y 0% en Pro.',
          'Los pagos en efectivo o por transferencia manual no pagan comisión.',
        ],
      },
      {
        h2: 'Recordatorios por WhatsApp y clientas que vuelven cada dos o tres semanas',
        paragraphs: [
          'El semipermanente y las esculpidas se mantienen cada pocas semanas, así que buena parte de tu agenda son clientas que vuelven. Desde el plan Plus, TurnosPro manda recordatorios automáticos por WhatsApp antes de cada turno, para que nadie se olvide.',
          'Desde Advance podés cargar turnos recurrentes: la clienta que viene cada tres semanas al service queda agendada sola y no tiene que volver a reservar. En Pro, además, tenés la ficha y el historial de cada clienta, para ver qué se hizo la última vez.',
        ],
      },
      {
        h2: 'Qué plan conviene para un salón de uñas',
        paragraphs: [
          'Todos los planes son los mismos para cualquier rubro, pero en uñas hay un detalle que conviene saber antes de arrancar:',
        ],
        bullets: [
          'Gratuito ($0, para siempre): 100 reservas por mes y hasta 3 agendas, con 1 servicio por agenda. Alcanza para probar con tus servicios principales.',
          'Plus ($8.000 por mes): servicios ilimitados para cargar todo tu menú, 200 reservas por mes, hasta 5 agendas, recordatorios automáticos y 30 mensajes de WhatsApp.',
          'Advance ($18.000 por mes): reservas y agendas ilimitadas, turnos recurrentes y 100 mensajes de WhatsApp.',
          'Pro ($30.000 por mes): todo lo de Advance, ficha e historial de clientas, 250 mensajes de WhatsApp y sin comisión por cobro online.',
        ],
        after: [
          'Los precios son finales en pesos y no hay permanencia: cambiás de plan desde el panel cuando quieras.',
        ],
      },
      {
        h2: 'Cómo arrancar',
        bullets: [
          'Te registrás con tu mail: te llega un código y entrás al panel, sin tarjeta.',
          'Cargás tus servicios con duración y precio, y los horarios de cada manicura.',
          'Si querés seña, conectás tu cuenta de Mercado Pago y la activás en los servicios largos.',
          'Ponés el link de reservas en la bio de Instagram y en tu WhatsApp.',
        ],
      },
    ],
    faqs: [
      {
        q: '¿Sirve si atiendo sola, en mi casa?',
        a: 'Sí. Cargás una sola agenda con tus horarios y tus servicios. Tus clientas reservan desde tu link y vos ves los turnos en el panel o en la app. Si después sumás otra manicura, le agregás su agenda.',
      },
      {
        q: '¿La agenda respeta lo que dura cada servicio?',
        a: 'Sí. Cada servicio tiene su duración y la agenda solo ofrece los horarios donde ese servicio entra completo. Unas esculpidas no se pueden reservar en el hueco de un esmaltado.',
      },
      {
        q: '¿Puedo pedir seña solo en algunos servicios?',
        a: 'Sí. La seña se activa servicio por servicio, en porcentaje o monto fijo, y podés pedirla a todas las clientas, solo a las nuevas o solo a los turnos reservados con anticipación. Se cobra con tu cuenta de Mercado Pago y el turno se confirma cuando se aprueba el pago.',
      },
      {
        q: '¿Mis clientas tienen que descargar una app?',
        a: 'No. Reservan desde el navegador del celular, con el link que ponés en Instagram o WhatsApp, sin registrarse ni instalar nada.',
      },
      {
        q: '¿Puedo usar el plan gratis con todos mis servicios?',
        a: 'El plan Gratuito incluye 1 servicio por agenda: con 3 agendas, hasta 3 servicios. Si querés cargar todo tu menú (semipermanente, kapping, esculpidas, retiro y demás), el plan Plus tiene servicios ilimitados y cuesta $8.000 por mes, sin permanencia.',
      },
      {
        q: '¿Cuánto cuesta un sistema de turnos para manicuras?',
        a: 'Hay un plan Gratuito para siempre, sin tarjeta, con 100 reservas por mes; los planes pagos cuestan $8.000 (Plus), $18.000 (Advance) y $30.000 (Pro) por mes, precio final en pesos, y no tienen permanencia.',
      },
    ],
    datePublished: '2026-11-03',
    dateModified: '2026-11-03',
  },
  {
    // Rubro spa y masajes (keyword-map A: "software para spa", 11/11). Mismos hechos que manicuras
    // (/api/subscription-plans, PlanEntitlementService, Service.RequiresDeposit/DepositPolicy) más:
    // Service.DurationMinutes sin tope (un day spa entra como un servicio), cupones desde Advance y
    // sin sucursales (allowMultiLocation es solo un flag del plan: no hay modelo ni pantalla de sucursales). No hay modelo de salas/camillas/equipos ni gift cards:
    // la agenda es por profesional y no se promete otra cosa.
    ...verticalLinks[5],
    title: 'Software para spa y masajes: turnos y señas | TurnosPro',
    description:
      'Turnos online para spa y masajistas: cada tratamiento con su duración, seña con Mercado Pago al reservar y recordatorios por WhatsApp. Empezá gratis.',
    h1: 'Software para spa y centros de masajes',
    eyebrow: 'Spa y masajes',
    callout: 'Arrancás gratis, sin tarjeta, y cambiás de plan cuando tu agenda lo pida.',
    intro: [
      'En un spa el turno es largo y la camilla queda tomada: un masaje descontracturante de una hora, piedras calientes de noventa minutos, un day spa que ocupa media mañana. Si el cliente no viene, ese tiempo no se recupera. TurnosPro es un software de turnos para spa y centros de masajes: tus clientes reservan solos desde tu link, eligen el tratamiento y el masajista, la agenda bloquea la duración real de cada servicio y, si querés, pagan una seña con Mercado Pago al reservar.',
      'Sirve si trabajás en un solo gabinete o si tenés un spa con varios masajistas y terapeutas. Te registrás con tu mail, sin tarjeta, y en el día ya tenés tu página de reservas para Instagram, WhatsApp y tu perfil de Google.',
    ],
    sections: [
      {
        h2: 'Cada tratamiento con su duración, también los de varias horas',
        paragraphs: [
          'Cargás tu carta de tratamientos con la duración y el precio de cada uno: masaje relajante, descontracturante, piedras calientes, drenaje linfático, reflexología, tratamientos corporales y faciales. Si vendés un day spa o un circuito, lo cargás como un servicio más, con su duración total y su precio.',
          'Cuando un cliente reserva, solo ve los horarios donde ese tratamiento entra completo: un masaje de noventa minutos no se ofrece en un hueco de una hora. Los bloqueos que cargás, como la preparación de la sala, un descanso o un día libre, tampoco se ofrecen.',
        ],
        bullets: [
          'Agenda por masajista o terapeuta, con vista diaria, semanal y mensual.',
          'Disponibilidad en tiempo real: dos clientes no pueden tomar el mismo turno.',
          'Bloqueos de horario por profesional.',
          'Aviso en el momento cada vez que entra una reserva.',
        ],
      },
      {
        h2: 'Una agenda por profesional, no por sala',
        paragraphs: [
          'En TurnosPro cada agenda es la de una persona: el masajista o la terapeuta que hace el tratamiento. El cliente elige con quién atenderse y ve solo los horarios libres de esa persona.',
          'TurnosPro no reserva salas, camillas ni equipos por separado. Si dos profesionales comparten una sala, ese cruce lo manejás con bloqueos en la agenda de cada uno.',
        ],
      },
      {
        h2: 'Seña con Mercado Pago para los turnos largos',
        paragraphs: [
          'Un masaje de noventa minutos que se cae a último momento es una camilla vacía durante una hora y media. Por eso podés pedir una seña al reservar: el cliente paga con Mercado Pago desde el celular, el turno se confirma solo cuando el pago se aprueba y la plata entra directo en tu cuenta.',
          'La seña se configura tratamiento por tratamiento, en porcentaje del precio o monto fijo. Podés pedirla a todos, solo a los clientes nuevos o solo a los turnos que se reservan con muchos días de anticipación.',
        ],
        bullets: [
          'Seña en porcentaje o monto fijo, por tratamiento.',
          'Cobro con tu propia cuenta de Mercado Pago.',
          'Comisión por cobro online de 5% en Gratuito, 2% en Plus, 1% en Advance y 0% en Pro.',
          'Los pagos en efectivo o por transferencia manual no pagan comisión.',
        ],
      },
      {
        h2: 'Recordatorios por WhatsApp, turnos fijos y promociones',
        paragraphs: [
          'Desde el plan Plus, TurnosPro manda recordatorios automáticos por WhatsApp antes de cada turno, desde el número de tu spa, para que nadie se olvide.',
          'Desde Advance podés cargar turnos recurrentes para los clientes que vienen todas las semanas al mismo masaje, y crear cupones de descuento para una promoción. En Pro, además, tenés la ficha y el historial de cada cliente, para saber qué tratamiento se hizo la última vez.',
        ],
      },
      {
        h2: 'Qué plan conviene para un spa',
        paragraphs: [
          'Todos los planes son los mismos para cualquier rubro, pero en un spa, con una carta de varios tratamientos, conviene mirar esto:',
        ],
        bullets: [
          'Gratuito ($0, para siempre): 100 reservas por mes y hasta 3 agendas, con 1 servicio por agenda. Alcanza para probar con tus tratamientos principales.',
          'Plus ($8.000 por mes): servicios ilimitados para cargar toda tu carta, 200 reservas por mes, hasta 5 agendas, recordatorios automáticos y 30 mensajes de WhatsApp.',
          'Advance ($18.000 por mes): reservas y agendas ilimitadas, turnos recurrentes, cupones de descuento y 100 mensajes de WhatsApp.',
          'Pro ($30.000 por mes): todo lo de Advance, ficha e historial de clientes, 250 mensajes de WhatsApp y sin comisión por cobro online.',
        ],
        after: [
          'Los precios son finales en pesos y no hay permanencia: cambiás de plan desde el panel cuando quieras.',
        ],
      },
      {
        h2: 'Cómo arrancar',
        bullets: [
          'Te registrás con tu mail: te llega un código y entrás al panel, sin tarjeta.',
          'Cargás tus tratamientos con duración y precio, y los horarios de cada masajista.',
          'Si querés seña, conectás tu cuenta de Mercado Pago y la activás en los tratamientos largos.',
          'Ponés el link de reservas en Instagram, en tu WhatsApp y en tu perfil de Google.',
        ],
      },
    ],
    faqs: [
      {
        q: '¿TurnosPro sirve como software para un spa?',
        a: 'Sí. Tus clientes reservan solos desde tu link, eligen el tratamiento y el masajista, y la agenda respeta lo que dura cada servicio. Podés pedir seña con Mercado Pago y, desde el plan Plus, mandar recordatorios por WhatsApp. La agenda es por profesional: TurnosPro no reserva salas ni camillas por separado.',
      },
      {
        q: '¿Puedo cargar tratamientos largos o un day spa?',
        a: 'Sí. Cada servicio tiene su duración y su precio, dure media hora o tres horas. Un day spa o un circuito se carga como un servicio con su duración total, y la agenda solo lo ofrece en los horarios donde entra completo.',
      },
      {
        q: '¿Puedo pedir seña solo en algunos tratamientos?',
        a: 'Sí. La seña se activa tratamiento por tratamiento, en porcentaje o monto fijo, y podés pedirla a todos los clientes, solo a los nuevos o solo a los turnos reservados con anticipación. Se cobra con tu cuenta de Mercado Pago y el turno se confirma cuando se aprueba el pago.',
      },
      {
        q: '¿Mis clientes tienen que descargar una app?',
        a: 'No. Reservan desde el navegador del celular, con el link que ponés en Instagram, WhatsApp o Google, sin registrarse ni instalar nada.',
      },
      {
        q: '¿Puedo usar el plan gratis con toda mi carta de tratamientos?',
        a: 'El plan Gratuito incluye 1 servicio por agenda: con 3 agendas, hasta 3 tratamientos. Si querés cargar toda tu carta, el plan Plus tiene servicios ilimitados y cuesta $8.000 por mes, sin permanencia.',
      },
      {
        q: '¿Cuánto cuesta un software para spa?',
        a: 'TurnosPro tiene un plan Gratuito para siempre, sin tarjeta, con 100 reservas por mes; los planes pagos cuestan $8.000 (Plus), $18.000 (Advance) y $30.000 (Pro) por mes, precio final en pesos, y no tienen permanencia.',
      },
    ],
    datePublished: '2026-11-11',
    dateModified: '2026-12-08',
  },
  {
    // Rubro psicólogos (keyword-map A: "ampliar consultorios a psicólogos", 20/11). Hechos: precios y límites
    // de /api/subscription-plans; turnos recurrentes cada 1 a 4 semanas desde Advance (BookingSeriesController,
    // IntervalWeeks 1-4); recordatorios, bot de confirmación (1 o 2) y cancelación por WhatsApp con
    // "Anticipación para cancelar" desde Plus (curso.ts); datos extra al reservar desde Advance; seña por
    // servicio (Service.RequiresDeposit/DepositPolicy); ficha e historial en Pro. No hay historia clínica,
    // obras sociales ni link de videollamada: la sesión online es una prestación más y no se promete otra cosa.
    ...verticalLinks[6],
    title: 'Agenda online para psicólogos | TurnosPro',
    description:
      'Agenda online para psicólogos: sesiones fijas cada semana o cada quince días, recordatorio y confirmación por WhatsApp y seña con Mercado Pago. Empezá gratis.',
    h1: 'Agenda online y turnos para psicólogos',
    eyebrow: 'Psicólogos',
    callout: 'Lo armás en un rato y arrancás gratis, sin tarjeta.',
    intro: [
      'La agenda de un psicólogo es casi toda de pacientes que vuelven: el mismo día y a la misma hora, cada semana o cada quince días. El trabajo no es dar turnos nuevos, es sostener esa agenda: recordarle la sesión a cada paciente, enterarte a tiempo de quién no viene y reacomodar cuando alguien cambia el horario o se toma vacaciones. TurnosPro es una agenda online para psicólogos: cargás la sesión fija de cada paciente una sola vez, los pacientes nuevos piden la primera entrevista solos desde tu link y, desde el plan Plus, cada uno recibe el recordatorio por WhatsApp antes de su sesión.',
      'Sirve si atendés solo, en tu consultorio o en tu casa, y también si compartís un espacio con otros terapeutas y cada uno tiene su agenda. Te registrás con tu mail, sin tarjeta, y en el día ya tenés tu link de turnos.',
    ],
    sections: [
      {
        h2: 'Sesiones fijas cada semana o cada quince días',
        paragraphs: [
          'Desde el plan Advance cargás el turno recurrente de cada paciente una sola vez: elegís el día, la hora y si se repite cada semana, cada dos, tres o cuatro semanas, y la agenda lo reserva solo. Si un paciente necesita mover una sesión puntual, la cambiás sin romper el resto de la serie; si termina el tratamiento o lo pausa, cortás la serie y esos horarios vuelven a quedar libres.',
          'Para tus vacaciones, una supervisión o un curso, cargás un bloqueo de horario y ese tiempo deja de ofrecerse en tu página de reservas.',
        ],
        bullets: [
          'Turnos recurrentes cada 1, 2, 3 o 4 semanas, desde el plan Advance.',
          'Vista diaria, semanal y mensual de tu agenda.',
          'Bloqueos de horario para vacaciones, supervisiones o cursos.',
          'Disponibilidad en tiempo real: dos pacientes no pueden tomar el mismo horario.',
        ],
      },
      {
        h2: 'Recordatorio y confirmación por WhatsApp antes de cada sesión',
        paragraphs: [
          'Desde el plan Plus, TurnosPro le manda a cada paciente un WhatsApp automático antes de su sesión, con la anticipación que elijas. Con el bot de confirmación, el paciente responde 1 para confirmar o 2 si no puede ir, y tu agenda se actualiza sola: si cancela, el horario queda libre para otro paciente.',
          'Así te enterás antes de la sesión, y no con el consultorio vacío, de quién no va a venir. Los recordatorios salen desde el WhatsApp de tu consultorio, con tu nombre.',
        ],
      },
      {
        h2: 'Primera entrevista desde tu link, con la sesión online como una prestación más',
        paragraphs: [
          'Los pacientes nuevos piden la primera entrevista desde tu página de reservas, sin registrarse ni instalar nada: eligen la prestación y un horario libre y dejan sus datos. Cargás cada prestación con su duración y, si querés, su precio: primera entrevista, sesión individual, sesión de pareja o sesión online. Desde el plan Advance podés sumar una pregunta propia al formulario de reserva, como el motivo de consulta o cómo te conoció.',
          'Si atendés por videollamada, la sesión online es una prestación más de tu agenda. TurnosPro no genera el link de la videollamada: lo mandás vos por el medio que ya usás.',
        ],
      },
      {
        h2: 'Seña con Mercado Pago para la primera entrevista',
        paragraphs: [
          'Si una primera entrevista se cae sin aviso, ese horario se pierde. Podés pedir una seña al reservar: el paciente paga con Mercado Pago desde el celular, el turno se confirma cuando se aprueba el pago y la plata entra en tu cuenta. La seña se configura prestación por prestación, en porcentaje o monto fijo, y podés pedírsela a todos los pacientes o solo a los nuevos.',
        ],
        bullets: [
          'Seña en porcentaje o monto fijo, por prestación.',
          'Cobro con tu propia cuenta de Mercado Pago.',
          'Comisión por cobro online de 5% en Gratuito, 2% en Plus, 1% en Advance y 0% en Pro.',
          'Los pagos en efectivo o por transferencia manual no pagan comisión.',
        ],
      },
      {
        h2: 'Una agenda de turnos, no una historia clínica',
        paragraphs: [
          'TurnosPro organiza tus turnos, recordatorios y cobros. En el plan Pro tenés además la ficha y el historial de turnos de cada paciente: cuándo vino, qué prestación tomó, si confirmó o canceló. No es una historia clínica ni gestiona obras sociales o prepagas, así que tus notas de sesión siguen donde las llevás hoy.',
          'Los datos de tu agenda están separados de los de los demás negocios y solo los ve el equipo que vos autorizás.',
        ],
      },
      {
        h2: 'Qué plan conviene para un psicólogo',
        paragraphs: [
          'Todos los planes son los mismos para cualquier rubro, pero con pacientes de sesión fija conviene mirar esto:',
        ],
        bullets: [
          'Gratuito ($0, para siempre): 100 reservas por mes y hasta 3 agendas. Alcanza para recibir primeras entrevistas desde tu link.',
          'Plus ($8.000 por mes): 200 reservas por mes, hasta 5 agendas, recordatorios y confirmación por WhatsApp y 30 mensajes de WhatsApp.',
          'Advance ($18.000 por mes): reservas y agendas ilimitadas, turnos recurrentes para tus pacientes de sesión fija y 100 mensajes de WhatsApp.',
          'Pro ($30.000 por mes): todo lo de Advance, ficha e historial de cada paciente, 250 mensajes de WhatsApp y sin comisión por cobro online.',
        ],
        after: [
          'Los precios son finales en pesos y no hay permanencia: cambiás de plan desde el panel cuando quieras.',
        ],
      },
    ],
    faqs: [
      {
        q: '¿TurnosPro sirve como agenda online para psicólogos?',
        a: 'Sí. Cargás tus prestaciones y tus horarios, los pacientes nuevos reservan solos desde tu link y, desde el plan Advance, la sesión fija de cada paciente se repite sola cada 1 a 4 semanas. Desde el plan Plus, cada paciente recibe el recordatorio por WhatsApp antes de su sesión.',
      },
      {
        q: '¿Puedo cargar la sesión fija semanal de cada paciente?',
        a: 'Sí, desde el plan Advance. Creás el turno recurrente una vez, elegís si se repite cada semana o cada 2, 3 o 4 semanas, y la agenda lo reserva sola. Podés mover una sesión puntual sin afectar el resto o cortar la serie cuando el paciente termina el tratamiento.',
      },
      {
        q: '¿El paciente puede confirmar o cancelar la sesión por WhatsApp?',
        a: 'Sí, desde el plan Plus. Le llega el recordatorio y responde 1 para confirmar o 2 si no puede ir; si cancela, el horario se libera en tu agenda.',
      },
      {
        q: '¿Sirve para sesiones online?',
        a: 'Sí, como una prestación más: cargás la sesión online con su duración y su precio y el paciente la reserva como cualquier otra. TurnosPro no genera el link de la videollamada; lo mandás vos por el medio que ya usás.',
      },
      {
        q: '¿TurnosPro reemplaza la historia clínica?',
        a: 'No. TurnosPro gestiona turnos, recordatorios, señas y, en el plan Pro, el historial de turnos de cada paciente. No es una historia clínica ni gestiona obras sociales o prepagas.',
      },
      {
        q: '¿Cuánto cuesta una agenda online para psicólogos?',
        a: 'TurnosPro tiene un plan Gratuito para siempre, sin tarjeta, con 100 reservas por mes; los planes pagos cuestan $8.000 (Plus), $18.000 (Advance) y $30.000 (Pro) por mes, precio final en pesos, y no tienen permanencia.',
      },
    ],
    datePublished: '2026-11-20',
    dateModified: '2026-11-20',
  },
  {
    // Landing de funcionalidad (no es un rubro): no va en verticalLinks para no aparecer en BusinessTypes/Footer.
    slug: 'reservas-online',
    path: '/reservas-online',
    label: 'Reservas online',
    businessTypeLabel: 'Reservas online',
    title: 'Recordatorio de turnos por WhatsApp y reservas online',
    description:
      'Recordatorio de turnos por WhatsApp desde tu número, reservas online 24/7 y señas con MercadoPago. Empezá gratis con TurnosPro, sin tarjeta.',
    h1: 'Reservas online con recordatorio de turnos por WhatsApp',
    eyebrow: 'Reservas online',
    intro: [
      'Un sistema de reservas online tiene que hacer tres cosas: dejar que el cliente reserve solo a cualquier hora, cobrarle una seña para que no falte y recordarle el turno por el canal que sí lee. TurnosPro hace las tres desde una sola cuenta: tu propia web de turnos disponible 24/7, señas con MercadoPago directo en tu cuenta y recordatorios y confirmación por WhatsApp desde tu propio número.',
      'Sirve para peluquerías, barberías, centros de estética, consultorios, estudios y cualquier negocio que trabaje con turnos. Se configura en 15 minutos, arranca gratis y no tiene permanencia.',
    ],
    sections: [
      {
        h2: 'Tu web de reservas, abierta las 24 horas',
        paragraphs: [
          'TurnosPro te da un sitio de reservas propio, rápido y pensado para el celular. Cargás tu catálogo de servicios con duración y precio, tus profesionales con sus horarios. El cliente entra desde el link que compartís en Instagram, en tu perfil de Google o en el estado de WhatsApp, elige servicio, profesional y horario, y reserva sin descargar ninguna app ni crear una cuenta.',
          'La disponibilidad se calcula en tiempo real: dos clientes no pueden tomar el mismo horario, los bloqueos que cargás (almuerzo, cursos, vacaciones) no se ofrecen y, desde el plan Advance, los turnos recurrentes se repiten solos. Vos ves todo en una agenda por profesional con vista diaria, semanal y mensual.',
        ],
      },
      {
        h2: 'Señas con MercadoPago, directo a tu cuenta',
        paragraphs: [
          'La reserva online sin seña es una promesa; con seña es un compromiso. En TurnosPro definís, servicio por servicio, si pedís una seña parcial o el pago completo. El cliente paga con MercadoPago desde el celular en el mismo momento en que reserva, y la plata entra directo en tu cuenta. TurnosPro no cobra por turno: según el plan se descuenta una comisión del cobro online, que baja a 0% en el plan Pro.',
        ],
        bullets: [
          'Seña parcial o pago total, configurable por servicio.',
          'Cobro con tu propia cuenta de MercadoPago.',
          'Comisión por cobro online de 5% (Gratuito) a 0% (Pro).',
          'El horario queda tomado recién cuando entra el pago.',
        ],
      },
      {
        h2: 'Recordatorio de turnos por WhatsApp desde tu número',
        paragraphs: [
          'Tus clientes no leen el mail: leen WhatsApp. TurnosPro manda el recordatorio de turnos por WhatsApp desde el número de tu negocio, que conectás con un QR, no desde uno genérico. Elegís con cuántos minutos de anticipación sale y qué dice: la plantilla completa sola el nombre del cliente, el servicio, la fecha y la hora. Le llega a cada turno confirmado que tenga un teléfono cargado, lo haya reservado el cliente por la web o lo hayas cargado vos en la agenda.',
          'Con el bot de confirmación, antes del turno el sistema le pregunta al cliente si viene: responde 1 para confirmar o 2 para cancelar, y también entiende respuestas como "dale" o "no puedo". Si cancela, el horario se libera solo y otra persona lo puede tomar. Los recordatorios y el bot vienen incluidos desde el plan Plus y salen del cupo de mensajes de WhatsApp de tu plan: 30 por mes en Plus, 100 en Advance y 250 en Pro. Si necesitás más, comprás packs.',
          'La seña hace que el cliente que no puede venir avise, y el recordatorio le da tiempo de hacerlo: el horario se libera y otra persona lo toma. Es la diferencia entre agendar turnos y cobrarlos.',
        ],
      },
      {
        h2: 'Gestión de clientes y reportes',
        paragraphs: [
          'En el plan Pro, cada cliente tiene su ficha con historial de turnos y preferencias, así que la persona que atiende sabe quién viene y qué se hizo la última vez. Los reportes te muestran ocupación y facturación por profesional, para saber qué horarios se llenan, qué servicios se venden y a quién conviene darle más agenda.',
        ],
      },
      {
        h2: 'Cómo empezar',
        bullets: [
          'Creás tu cuenta y entrás directo al plan Gratuito, sin tarjeta.',
          'Cargás servicios, precios, profesionales y horarios.',
          'Compartís tu link de reservas en redes y en tu perfil de Google.',
          'Activás las señas con tu cuenta de MercadoPago y, desde Plus, los recordatorios y el bot de confirmación por WhatsApp.',
        ],
        after: [
          'Todo el proceso lleva 15 minutos. Si venís de un cuaderno o de una planilla, cargás en la agenda los turnos que ya tenías y seguís.',
        ],
      },
    ],
    faqs: [
      {
        q: '¿Qué es un sistema de reservas online?',
        a: 'Es una web donde tus clientes reservan solos un turno, eligiendo servicio, profesional y horario, sin llamarte ni escribirte. TurnosPro suma a eso la seña con MercadoPago y los recordatorios por WhatsApp, que son lo que baja las ausencias.',
      },
      {
        q: '¿Los recordatorios por WhatsApp están incluidos?',
        a: 'Sí, desde el plan Plus, junto con el bot de confirmación y sin pagar nada aparte. Los mensajes salen desde tu propio número y del cupo de tu plan: 30 por mes en Plus, 100 en Advance y 250 en Pro; si necesitás más, comprás packs. El plan Gratuito no incluye WhatsApp.',
      },
      {
        q: '¿Cómo funciona el recordatorio de turnos por WhatsApp?',
        a: 'Conectás el WhatsApp de tu negocio con un QR, prendés los recordatorios y elegís con cuántos minutos de anticipación salen. Desde ahí, cada turno confirmado recibe su recordatorio automático por WhatsApp desde tu número y con el texto que vos definas, lo haya reservado el cliente por la web o lo hayas cargado vos en la agenda. No tenés que mandar nada a mano. Si además prendés el bot de confirmación, el cliente responde 1 para confirmar o 2 para cancelar, y el horario cancelado vuelve a quedar libre en la agenda.',
      },
      {
        q: '¿Con cuánta anticipación sale el recordatorio de turnos?',
        a: 'La elegís vos, en minutos antes del turno: viene en 60, o sea una hora antes, y la podés cambiar cuando quieras (por ejemplo, 1.440 minutos para que salga el día anterior). La pregunta del bot de confirmación se configura aparte, en minutos u horas antes, así que podés pedir la confirmación el día anterior y mandar el recordatorio una hora antes.',
      },
      {
        q: '¿TurnosPro cobra comisión por las reservas o por las señas?',
        a: 'Por reserva, no. Por cobro online, depende del plan: 5% en Gratuito, 2% en Plus, 1% en Advance y 0% en Pro. La comisión se descuenta sola de cada cobro con MercadoPago; los cobros en efectivo o transferencia manual no pagan comisión.',
      },
      {
        q: '¿Mis clientes tienen que instalar una app?',
        a: 'No. Reservan desde el navegador del celular, con un link, sin descargar nada ni crear una cuenta. El recordatorio les llega por WhatsApp.',
      },
      {
        q: '¿Cuánto cuesta el sistema de reservas online?',
        a: 'Hay un plan Gratuito para siempre, sin tarjeta, con 100 reservas por mes; los planes pagos cuestan $8.000 (Plus), $18.000 (Advance) y $30.000 (Pro) por mes, precio final en pesos, y no tienen permanencia.',
      },
      {
        q: '¿Sirve para varios profesionales?',
        a: 'Sí. Cada profesional tiene su agenda, sus servicios y sus horarios. No pagás por profesional: el plan Gratuito incluye hasta 3 agendas, Plus hasta 5 y Advance y Pro, ilimitadas.',
      },
    ],
    datePublished: '2026-09-04',
    dateModified: '2026-12-08',
  },
  {
    // Landing de funcionalidad (señas). Cada afirmación sale del backend:
    // Service.RequiresDeposit/DepositPercentage/DepositFixedAmount/DepositPolicy (TenantEntities.cs),
    // MercadoPagoService.CalculateDepositAsync / CreatePaymentPreferenceAsync / webhook, PublicController.CreateBooking.
    // Ojo: el webhook NO libera turnos impagos solos y TurnosPro NO devuelve señas: no prometer eso.
    slug: 'sistema-de-turnos-con-sena',
    path: '/sistema-de-turnos-con-sena',
    label: 'Turnos con seña',
    businessTypeLabel: 'Turnos con seña',
    kind: 'feature',
    title: 'Sistema de turnos con seña por Mercado Pago | TurnosPro',
    description:
      'Cobrá la seña del turno online con Mercado Pago: el cliente paga al reservar, el turno se confirma solo y la plata entra en tu cuenta. Gratis para empezar.',
    h1: 'Sistema de turnos con seña por Mercado Pago',
    eyebrow: 'Señas con Mercado Pago',
    intro: [
      'Un turno sin seña es una promesa; un turno con seña es un compromiso. Con TurnosPro, sistema de turnos online, cobrás la seña del turno online con Mercado Pago en el mismo momento en que el cliente reserva: elige servicio, profesional y horario en tu web de turnos, paga desde el celular y el turno se confirma solo cuando Mercado Pago aprueba el pago.',
      'La plata entra directo en tu cuenta de Mercado Pago, que conectás una sola vez desde el panel. TurnosPro no cobra por turno: según el plan se descuenta una comisión del cobro online, que va de 5% en Gratuito a 0% en Pro. Vos elegís qué servicios piden seña, de cuánto y a qué clientes.',
    ],
    sections: [
      {
        h2: 'Por qué pedir seña para los turnos',
        paragraphs: [
          'Cuando reservar no cuesta nada, cancelar tampoco: el cliente que se olvida o le surge otra cosa simplemente no viene, y ese horario ya no lo vendés. En los servicios largos o caros, un turno perdido es una parte grande del día.',
          'La seña cambia esa ecuación. Filtra las reservas al pasar y hace que el que no puede venir te avise antes, porque tiene plata puesta. Y si no avisa, la seña cubre parte del horario que perdiste.',
          'El problema es cobrarla a mano: pasar el alias, esperar el comprobante, revisar la cuenta y recién ahí confirmar el turno. Un sistema de turnos con seña online hace todo ese ida y vuelta solo.',
        ],
      },
      {
        h2: 'Cómo funciona la seña con Mercado Pago en TurnosPro, paso a paso',
        bullets: [
          'El cliente entra a tu web de turnos, elige servicio, profesional y horario y deja sus datos. No tiene que crear una cuenta ni descargar nada.',
          'Si ese servicio pide seña, TurnosPro calcula el monto según tu configuración y abre el pago de Mercado Pago por ese importe, a nombre de tu negocio.',
          'Mientras el cliente paga, el turno queda en tu agenda como pendiente de pago y ese horario no se le ofrece a nadie más.',
          'Cuando Mercado Pago aprueba el pago, el turno pasa a confirmado automáticamente y el cobro queda registrado en el turno.',
          'Te llega el aviso de seña recibida en la app de TurnosPro, sin pedir comprobantes ni revisar la cuenta.',
        ],
        after: [
          'Si usás el asistente de WhatsApp de TurnosPro, el cliente que reserva por chat recibe el link de la seña en la misma conversación y, cuando el pago se acredita, un mensaje que le confirma el turno.',
        ],
      },
      {
        h2: 'Qué pasa si el cliente no paga la seña o cancela',
        paragraphs: [
          'Si el cliente no completa el pago, el turno no se confirma: queda como pendiente de pago. TurnosPro no lo da de baja solo, así que vos decidís qué hacer: esperarlo, escribirle o cancelarlo desde la agenda. Cuando lo cancelás, el horario vuelve a quedar libre para otra reserva.',
          'Si el cliente ya pagó y después cancela, la seña está en tu cuenta de Mercado Pago, no en TurnosPro. La política la ponés vos: si avisó con tiempo podés devolverla desde tu Mercado Pago o acordar usarla en otro turno; si no avisó, te la quedás como compensación. TurnosPro no hace devoluciones automáticas ni retiene la plata en el medio.',
        ],
      },
      {
        h2: 'Cómo configurar las señas en TurnosPro',
        bullets: [
          'Conectás tu cuenta de Mercado Pago desde el panel: autorizás a TurnosPro en Mercado Pago, sin copiar claves ni tokens a mano.',
          'En cada servicio activás "Requiere seña para reservar". Los servicios sin seña se siguen reservando como siempre.',
          'Elegís el tipo de seña: un porcentaje del precio del servicio o un monto fijo. La seña nunca supera el precio del servicio.',
          'Elegís a quién se la pedís: a todos los clientes, solo a los clientes nuevos o solo cuando el turno se reserva con cierta cantidad de días de anticipación.',
        ],
        after: [
          'Podés cambiar la configuración de cada servicio cuando quieras. Las señas con Mercado Pago vienen desde el plan Gratuito, sin tarjeta.',
        ],
      },
    ],
    faqs: [
      {
        q: '¿Cómo cobro la seña de un turno con Mercado Pago?',
        a: 'Conectás tu cuenta de Mercado Pago a TurnosPro y activás la seña en los servicios que quieras. Cuando un cliente reserva uno de esos servicios desde tu web de turnos, paga la seña con Mercado Pago en ese momento y el turno se confirma solo cuando el pago se aprueba.',
      },
      {
        q: '¿La seña puede ser un porcentaje o un monto fijo?',
        a: 'Las dos cosas. En cada servicio elegís si la seña es un porcentaje del precio o un monto fijo, y si se la pedís a todos los clientes, solo a los nuevos o solo a las reservas hechas con cierta anticipación. La seña nunca supera el precio del servicio.',
      },
      {
        q: '¿Qué pasa si el cliente reserva y no paga la seña?',
        a: 'El turno no se confirma: queda en tu agenda como pendiente de pago y ese horario no se ofrece a otros clientes. TurnosPro no lo cancela solo; si no paga, lo cancelás vos desde la agenda y el horario vuelve a quedar libre.',
      },
      {
        q: '¿TurnosPro cobra comisión por las señas?',
        a: 'Depende del plan: 5% en Gratuito, 2% en Plus, 1% en Advance y 0% en Pro. Se descuenta sola de cada cobro online con Mercado Pago; además corren las comisiones de tu propia cuenta de Mercado Pago. Los cobros en efectivo o transferencia manual no pagan comisión.',
      },
      {
        q: '¿Cómo devuelvo una seña si el cliente cancela?',
        a: 'Como la plata está en tu cuenta de Mercado Pago, la devolución la hacés vos desde Mercado Pago, según la política de cancelación que tengas. TurnosPro no devuelve señas automáticamente ni retiene el dinero.',
      },
    ],
    datePublished: '2026-10-15',
    dateModified: '2026-10-16',
  },
  {
    // Landing de "gratis" (freemium). Hechos: todo negocio nace en el plan Gratuito (code "free"), sin
    // prueba ni tarjeta; límites y precios de PlanCatalog / pricingContent (content.ts). La comisión es
    // por cobro online y la descuenta Mercado Pago (5% Gratuito, 2% Plus, 1% Advance, 0% Pro).
    slug: 'sistema-de-turnos-online-gratis',
    path: '/sistema-de-turnos-online-gratis',
    label: 'Plan gratuito',
    businessTypeLabel: 'Plan gratuito',
    kind: 'feature',
    featureCopy: {
      callout: 'El plan Gratuito no vence: es tu sistema de turnos para siempre, y te pasás de plan solo si lo necesitás.',
      pricingIntro:
        'Arrancás en Gratuito, sin tarjeta y para siempre. Cuando necesitás más reservas, recordatorios automáticos o mensajes de WhatsApp, te pasás a Plus, Advance o Pro desde el panel, sin permanencia.',
      faqTitle: 'Preguntas frecuentes sobre el plan gratuito',
    },
    title: 'Sistema de turnos online gratis para siempre | TurnosPro',
    description:
      'Sistema y agenda de turnos online gratis, sin tarjeta ni vencimiento: 100 reservas por mes, hasta 3 agendas, cobros con Mercado Pago y métricas.',
    h1: 'Sistema de turnos online gratis, para siempre y sin tarjeta',
    eyebrow: 'Plan gratuito',
    intro: [
      'TurnosPro, sistema de turnos online, tiene un plan Gratuito de verdad: no es una prueba que se vence ni te pide tarjeta. Te registrás con tu mail, cargás tus servicios y tus horarios y en el día ya tenés tu link de reservas para compartir por WhatsApp o Instagram, con 100 reservas por mes incluidas.',
      'Tus clientes reservan solos las 24 horas, vos cobrás con Mercado Pago o transferencia y ves cómo viene el mes en el panel de métricas. Cuando tu agenda crece, te pasás de plan desde el panel; mientras tanto, no pagás nada.',
    ],
    sections: [
      {
        h2: '¿Hay un sistema de turnos online gratis de verdad?',
        paragraphs: [
          'Lo que se suele llamar "gratis" son tres cosas distintas: una agenda en papel o en una planilla, la prueba gratis de un sistema pago que después se vence, y un plan gratuito que se puede usar para siempre. La agenda en papel no cuesta nada, pero no toma reservas sola y depende de que alguien conteste cada mensaje. Si querés arrancar así, tenemos una agenda de turnos para imprimir, gratis, con hojas diaria y semanal por profesional.',
          'TurnosPro es la tercera opción: un plan Gratuito sin fecha de vencimiento. Como todo plan gratuito tiene límites claros, y conviene mirarlos antes de elegir: cuántas reservas por mes permite, cuántas agendas, si se puede cobrar online y cuánto se lleva el sistema por cada cobro. Acá van todos, sin letra chica.',
        ],
      },
      {
        h2: 'Qué incluye el plan Gratuito',
        bullets: [
          '100 reservas por mes, desde tu página de reservas con link propio, abierta las 24 horas.',
          'Hasta 3 agendas, para vos y dos profesionales más, con 1 servicio por agenda.',
          'Cobros con Mercado Pago y transferencia: la plata entra a tu cuenta.',
          'Panel de métricas para ver reservas, ocupación y cobros del mes.',
          '5% de comisión por cobro online. Las reservas sin cobro y los pagos en efectivo o transferencia manual no pagan nada.',
        ],
        after: [
          'No hay período de prueba ni cobro automático: nunca dejaste una tarjeta, así que nadie te va a debitar nada.',
        ],
      },
      {
        h2: 'Agenda de turnos online gratis: qué hacés desde el panel',
        paragraphs: [
          'Si lo que buscás es una agenda de turnos online gratis, el plan Gratuito es eso: una agenda donde entran solos los turnos que tus clientes reservan desde tu link, y donde también cargás los que te piden por teléfono o en persona.',
        ],
        bullets: [
          'Mirás la agenda por día, por semana o por mes, y la filtrás por profesional o por estado del turno.',
          'Cargás a mano un turno con su servicio, su profesional y su horario.',
          'Movés un turno a otro horario arrastrándolo en la agenda.',
          'Bloqueás vacaciones, un franco o unas horas para que nadie reserve en ese horario.',
        ],
        after: [
          'Los recordatorios automáticos por WhatsApp no están en el plan Gratuito: vienen desde Plus.',
        ],
      },
      {
        h2: 'Cómo empezar en 3 pasos',
        bullets: [
          'Te registrás con tu mail: te llega un código, lo ingresás y entrás directo al panel. No dejás tarjeta.',
          'Cargás tus servicios con su duración y precio, tus agendas y sus horarios.',
          'Compartís tu link de reservas y empezás a recibir turnos.',
        ],
      },
      {
        h2: 'Cuándo conviene pasarse de plan',
        paragraphs: [
          'El plan Gratuito alcanza para arrancar y para negocios chicos. Conviene pasarse cuando tu agenda empieza a pedir más:',
        ],
        bullets: [
          'Plus ($8.000 por mes): si pasás las 100 reservas, necesitás hasta 5 agendas o más de un servicio por agenda, o querés recordatorios automáticos y 30 mensajes de WhatsApp por mes. La comisión baja al 2%.',
          'Advance ($18.000 por mes): reservas y agendas ilimitadas, 100 mensajes de WhatsApp, reservas recurrentes, cupones de descuento y transferencia bancaria automática, con 1% de comisión.',
          'Pro ($30.000 por mes): todo lo de Advance más ficha e historial de clientes, campos personalizados ilimitados, píxel y Google Analytics, 250 mensajes de WhatsApp y sin comisión por cobro.',
        ],
        after: [
          'Los precios son finales en pesos y no hay permanencia: subís, bajás o volvés al plan Gratuito desde el panel cuando quieras.',
        ],
      },
    ],
    faqs: [
      {
        q: '¿Hay un sistema de turnos online gratis?',
        a: 'Sí. TurnosPro tiene un plan Gratuito para siempre, sin tarjeta: 100 reservas por mes, hasta 3 agendas, cobros con Mercado Pago y transferencia y panel de métricas. Si todavía no querés un sistema, también tenemos una agenda de turnos para imprimir, gratis.',
      },
      {
        q: '¿TurnosPro sirve como agenda de turnos online gratis?',
        a: 'Sí. El plan Gratuito incluye la agenda online con vista por día, semana y mes, hasta 3 agendas y 100 reservas por mes desde tu link. Los turnos que te piden por teléfono los cargás a mano desde el panel. No pide tarjeta ni se vence.',
      },
      {
        q: '¿El plan gratuito se vence?',
        a: 'No. No es una prueba: lo usás todo el tiempo que quieras. Solo pagás si decidís pasarte a Plus, Advance o Pro.',
      },
      {
        q: '¿Necesito tarjeta de crédito para registrarme?',
        a: 'No. Te registrás con tu mail, entrás al panel y usás TurnosPro sin dejar tarjeta ni datos de pago.',
      },
      {
        q: '¿Qué incluye el plan gratuito?',
        a: '100 reservas por mes, hasta 3 agendas con 1 servicio por agenda, cobros con Mercado Pago y transferencia y panel de métricas. Los recordatorios automáticos y los mensajes de WhatsApp vienen desde el plan Plus.',
      },
      {
        q: '¿Cuánto cobra TurnosPro por cada cobro en el plan gratuito?',
        a: 'Un 5% de cada cobro online, que se descuenta solo de cada cobro con Mercado Pago. Las reservas sin cobro y los pagos en efectivo o transferencia manual no pagan comisión. En Plus la comisión baja al 2%, en Advance al 1% y en Pro es 0%.',
      },
      {
        q: '¿Qué pasa si llego a las 100 reservas del mes?',
        a: 'Tus clientes no pueden reservar online hasta el mes siguiente o hasta que mejores el plan; ves el contador de reservas del mes en el panel. Plus suma 200 reservas por mes y Advance, ilimitadas. Cuestan $8.000 y $18.000 por mes (Pro, $30.000), precio final en pesos y sin permanencia.',
      },
    ],
    datePublished: '2026-10-16',
    dateModified: '2026-12-23',
  },
];

export function getVertical(slug: string): VerticalContent {
  const v = verticals.find((x) => x.slug === slug);
  if (!v) throw new Error(`Vertical no encontrada: ${slug}`);
  return v;
}

