/**
 * Páginas /alternativas/<competidor>: comparativas para negocios de Argentina. Los datos del competidor son los que
 * publica su sitio oficial, con la URL y la fecha en que se leyeron (se muestran en la página). Si el sitio no publica
 * un dato, se dice "no lo publica"; nunca se completa con suposiciones. Al actualizar, cambiar `checkedAt`.
 */
export interface AlternativeRow {
  label: string;
  turnospro: string;
  competitor: string;
}

export interface AlternativeContent {
  slug: 'agendapro' | 'booksy';
  path: string;
  competitor: string;
  title: string;
  description: string;
  h1: string;
  intro: string[];
  source: { url: string; checkedAt: string };
  rows: AlternativeRow[];
  sections: { h2: string; paragraphs?: string[]; bullets?: string[] }[];
  faqs: { q: string; a: string }[];
  dateModified: string;
}

const TP = {
  free: 'Sí, para siempre y sin tarjeta: 100 reservas por mes y hasta 3 agendas.',
  price: '$0 (Gratuito), $8.000 (Plus), $18.000 (Advance) y $30.000 (Pro) por mes, precio final.',
  team: 'No cobra por profesional: hasta 3 agendas en Gratuito, 5 en Plus e ilimitadas desde Advance.',
  commission: '5% en Gratuito, 2% en Plus, 1% en Advance y 0% en Pro, sobre lo que cobrás online con Mercado Pago.',
  mp: 'En todos los planes, con la plata directo en tu cuenta.',
  whatsapp: 'Desde Plus, desde el número de tu negocio: 30, 100 o 250 mensajes por mes según el plan; el cliente confirma con 1 o 2.',
  app: 'App para el negocio en iPhone; tus clientes reservan desde tu link, sin descargar nada.',
};

export const alternatives: AlternativeContent[] = [
  {
    slug: 'agendapro',
    path: '/alternativas/agendapro',
    competitor: 'AgendaPro',
    title: 'Alternativa a AgendaPro en Argentina | TurnosPro',
    description:
      '¿Buscás una alternativa a AgendaPro? TurnosPro, sistema de turnos online, tiene plan gratis, precios en pesos, señas con Mercado Pago y no cobra por profesional.',
    h1: 'Alternativa a AgendaPro para negocios de Argentina',
    intro: [
      'Si estás mirando AgendaPro y te preguntás si hay algo más simple o más barato para tu peluquería, barbería, centro de estética o consultorio, esta página es para vos. La escribimos desde TurnosPro, sistema de turnos online, así que ya sabés de qué lado estamos.',
      'Por eso cada dato de AgendaPro dice de dónde sale: es lo que publica su página de planes para Argentina, que leímos el 8 de diciembre de 2026. Si algo cambió, avisanos y lo corregimos. Y te decimos también cuándo te conviene quedarte con AgendaPro.',
    ],
    source: { url: 'https://agendapro.com/ar/planes', checkedAt: '8 de diciembre de 2026' },
    rows: [
      { label: 'Plan gratis', turnospro: TP.free, competitor: 'No tiene plan gratis. Ofrece 14 días de prueba sin tarjeta.' },
      { label: 'Precio por mes', turnospro: TP.price, competitor: 'Individual $9.900 (los primeros 3 meses a $990), Básico $19.900, Premium $39.900 y Pro IA $129.900, IVA incluido, para cuentas nuevas. Anual con 15% de descuento.' },
      { label: 'Profesionales', turnospro: TP.team, competitor: '1 en Individual; 2 incluidos en Básico y Premium (+$5.000 por cada uno del 3.º al 5.º y +$10.000 desde el 6.º); hasta 5 en Pro IA (+$20.000 desde el 6.º).' },
      { label: 'Comisión por cobro online', turnospro: TP.commission, competitor: 'No la publica.' },
      { label: 'Mercado Pago', turnospro: TP.mp, competitor: 'Integración con Mercado Pago en los cuatro planes.' },
      { label: 'Recordatorios por WhatsApp', turnospro: TP.whatsapp, competitor: '50 por profesional por mes desde el número de AgendaPro, o ilimitados si conectás el tuyo (los mensajes que cobra Meta los pagás vos). Pack extra desde $7.900 por mes.' },
      { label: 'Marketplace y Google', turnospro: 'No es un marketplace: tus clientes reservan desde tu link. Directorio de negocios opcional en turnos-pro.com/negocios.', competitor: 'Marketplace propio y botón "Reservar" en Google en todos los planes.' },
      { label: 'App', turnospro: TP.app, competitor: 'No lo menciona en su página de planes para Argentina.' },
    ],
    sections: [
      {
        h2: 'Cuándo te conviene AgendaPro',
        bullets: [
          'Si tenés un salón grande y querés una suite completa: caja, inventario, giftcards, fidelización y marketplace en el mismo sistema (según su sitio en noviembre de 2026).',
          'Si te importa aparecer en un marketplace de reservas y tener el botón "Reservar" en Google sin configurar nada.',
          'Si atendés sola o solo y vas a pagar igual: el plan Individual ($9.900) trae más funciones que el Plus de TurnosPro ($8.000).',
        ],
      },
      {
        h2: 'Cuándo te conviene TurnosPro',
        bullets: [
          'Querés empezar sin pagar: el plan Gratuito es para siempre y ya cobra señas con Mercado Pago en la reserva.',
          'Tenés equipo: TurnosPro no cobra por profesional. Con 3 o más profesionales, la diferencia de precio crece en cada uno que sumás.',
          'Querés algo simple: link de reservas, seña, recordatorio por WhatsApp con 1 o 2 y la agenda en el celular, sin una suite que no vas a usar.',
        ],
      },
      {
        h2: 'Cómo pasarte de AgendaPro a TurnosPro',
        bullets: [
          'Creás tu cuenta gratis con tu mail, sin tarjeta.',
          'Cargás tus servicios con su duración y precio, tus profesionales y sus horarios.',
          'Cargás en la agenda los turnos que ya tenías dados (TurnosPro no importa datos de otro sistema: se cargan a mano).',
          'Conectás Mercado Pago y activás la seña en los servicios que la piden.',
          'Cambiás el link de reservas en tu Instagram, tu WhatsApp Business y tu perfil de Google.',
        ],
      },
    ],
    faqs: [
      { q: '¿TurnosPro es una alternativa gratis a AgendaPro?', a: 'TurnosPro tiene un plan Gratuito para siempre, sin tarjeta: 100 reservas por mes, hasta 3 agendas y señas con Mercado Pago (5% por cobro online). AgendaPro, según su sitio para Argentina, no tiene plan gratis: ofrece 14 días de prueba.' },
      { q: '¿TurnosPro cobra por profesional?', a: 'No. Hasta 3 agendas en Gratuito, hasta 5 en Plus e ilimitadas en Advance y Pro, por el mismo precio.' },
      { q: '¿Puedo usar mi número de WhatsApp?', a: 'Sí, desde el plan Plus: el recordatorio y la confirmación salen del número de tu negocio, con 30, 100 o 250 mensajes por mes según el plan.' },
      { q: '¿Puedo llevarme mis datos de AgendaPro?', a: 'TurnosPro no importa datos de otros sistemas: cargás tus servicios, profesionales y turnos a mano. Lleva unos 15 minutos para un negocio chico.' },
    ],
    dateModified: '2026-12-08',
  },
  {
    slug: 'booksy',
    path: '/alternativas/booksy',
    competitor: 'Booksy',
    title: 'Alternativa a Booksy en Argentina | TurnosPro',
    description:
      '¿Buscás una alternativa a Booksy en Argentina? TurnosPro, sistema de turnos online, tiene plan gratis, precios en pesos y señas con Mercado Pago en tu cuenta.',
    h1: 'Alternativa a Booksy para peluquerías y barberías de Argentina',
    intro: [
      'Booksy es conocido por su app de reservas para barberías y salones, sobre todo en Europa y Estados Unidos. Si tenés una peluquería, una barbería o un centro de estética en Argentina y lo estás mirando, acá van las diferencias con TurnosPro, sistema de turnos online hecho en Buenos Aires.',
      'La escribimos desde TurnosPro. Leímos la página de Booksy para negocios de Argentina el 8 de diciembre de 2026: está casi toda en inglés y no publica precios, comisiones ni medios de pago para el país. Lo que no encontramos, lo decimos así.',
    ],
    source: { url: 'https://booksy.com/biz/es-ar/', checkedAt: '8 de diciembre de 2026' },
    rows: [
      { label: 'Cómo reserva el cliente', turnospro: 'Desde tu link (tunegocio.turnos-pro.com), sin app ni cuenta. No ve a otros negocios.', competitor: 'Booksy es un marketplace: los clientes buscan negocios por ciudad en su app.' },
      { label: 'Plan gratis', turnospro: TP.free, competitor: 'No lo publica para Argentina.' },
      { label: 'Precio por mes', turnospro: TP.price, competitor: 'No lo publica para Argentina.' },
      { label: 'Comisión por cobro online', turnospro: TP.commission, competitor: 'No la publica.' },
      { label: 'Mercado Pago', turnospro: TP.mp, competitor: 'No lo menciona en su página para negocios.' },
      { label: 'Recordatorios por WhatsApp', turnospro: TP.whatsapp, competitor: 'No lo menciona en su página para negocios.' },
      { label: 'Idioma', turnospro: 'Español rioplatense, en pesos y con equipo en Buenos Aires.', competitor: 'Su página para negocios de Argentina está casi toda en inglés.' },
    ],
    sections: [
      {
        h2: 'La diferencia de fondo: marketplace o link propio',
        paragraphs: [
          'En un marketplace como Booksy tu negocio aparece en una app donde el cliente también ve a la competencia. Te puede traer clientes nuevos si en tu ciudad la gente usa esa app.',
          'TurnosPro no es un marketplace: el cliente entra a tu página de reservas desde tu Instagram, tu WhatsApp o tu perfil de Google, reserva y paga la seña sin descargar nada. Si querés aparecer en un listado, está el directorio de negocios de TurnosPro, que podés apagar cuando quieras.',
        ],
      },
      {
        h2: 'Cuándo te conviene Booksy',
        bullets: ['Si querés que te encuentren clientes nuevos dentro de una app de reservas y en tu ciudad hay clientes que la usan. Booksy no publica cuántos negocios o clientes tiene en Argentina.'],
      },
      {
        h2: 'Cuándo te conviene TurnosPro',
        bullets: [
          'Querés cobrar la seña con Mercado Pago, en pesos y directo a tu cuenta.',
          'Querés que tus clientes reserven sin descargar nada, desde tu link.',
          'Querés empezar gratis y saber cuánto vas a pagar: los precios están publicados en pesos.',
          'Querés el recordatorio por WhatsApp desde el número de tu negocio.',
        ],
      },
    ],
    faqs: [
      { q: '¿Booksy funciona en Argentina?', a: 'Su sitio tiene una versión para negocios de Argentina y su app muestra ciudades argentinas. A diciembre de 2026 no publica precios, comisiones ni medios de pago para el país.' },
      { q: '¿TurnosPro tiene app para el cliente?', a: 'No hace falta: el cliente reserva desde tu link, en el navegador. La app de TurnosPro es para vos y tu equipo.' },
      { q: '¿Puedo cobrar seña con Mercado Pago en TurnosPro?', a: 'Sí, desde el plan Gratuito, con la plata directo en tu cuenta de Mercado Pago.' },
    ],
    dateModified: '2026-12-08',
  },
];

export function getAlternative(slug: AlternativeContent['slug']): AlternativeContent {
  const a = alternatives.find((x) => x.slug === slug);
  if (!a) throw new Error(`alternativa desconocida: ${slug}`);
  return a;
}
