import type { ClientCaseDict } from '../client-case';

const es: ClientCaseDict = {
  meta: {
    title: 'Fundación Larimar · Trabajo para cliente · Juan Manuel Armero',
    description: 'Plataforma web para una fundación: sitio público, inscripción a talleres sin crear cuenta, certificados verificables y panel administrativo.',
  },
  slug: 'fundacion-larimar',
  title: 'De la inscripción al certificado, en un solo lugar.',
  lede: 'Plataforma web para una fundación de acompañamiento psicosocial. Presenta su trabajo, recibe inscripciones a talleres y le da al equipo un panel para administrarlo todo.',
  facts: [
    { term: 'Cliente', value: 'Fundación Larimar' },
    { term: 'Mi trabajo', value: 'Diseño, desarrollo e infraestructura' },
    { term: 'Estado', value: 'Próximo lanzamiento' },
    { term: 'Stack', value: 'Next.js · TypeScript · Supabase · Docker' },
  ],
  need: 'La fundación necesitaba mostrar sus proyectos y ofrecer talleres con cupo limitado, sin pedirle a cada persona que creara una cuenta y sin depender de un desarrollador para publicar.',
  solution: [
    { title: 'Sitio público', body: 'Proyectos, talleres y contacto, pensado para leerse bien en celular y aparecer en buscadores.' },
    { title: 'Inscripción sin cuenta', body: 'La persona elige una fecha, deja sus datos y su cupo queda reservado por tiempo limitado.' },
    { title: 'Certificados verificables', body: 'Cada certificado lleva un código QR que cualquiera puede comprobar en el sitio.' },
    { title: 'Panel administrativo', body: 'El equipo publica talleres, confirma pagos, imprime listas de asistencia y descarga reportes.' },
  ],
  hero: { caption: 'Portada del sitio', alt: 'Portada del sitio de la Fundación Larimar con sus accesos a proyectos y formaciones' },
  shots: [
    { caption: 'Talleres publicados por el equipo', alt: 'Listado de formaciones con duración y personas que facilitan' },
    { caption: 'Inscripción con fecha, valor y cupos a la vista', alt: 'Formulario de inscripción junto al resumen de la fecha elegida' },
    { caption: 'Validación pública de un certificado', alt: 'Página que confirma que un certificado es válido' },
  ],
  phones: [
    { caption: 'Portada en celular', alt: 'Portada del sitio en un celular' },
    { caption: 'Inscripción en celular', alt: 'Inscripción a un taller en un celular' },
  ],
  inside: {
    title: 'Cuidar los datos también es parte del diseño.',
    items: [
      'La base de datos controla los cupos, así que dos personas no pueden quedarse con el mismo lugar.',
      'Cada inscripción guarda la fecha y la versión del consentimiento que aceptó la persona.',
      'El panel exige una cuenta autorizada y comprueba la sesión dos veces antes de mostrar información.',
      'Los pagos en línea están integrados y pendientes de las pruebas finales antes del lanzamiento.',
    ],
  },
  note: 'Capturas del sitio real con datos ficticios. La marca y los contenidos que aparecen en ellas pertenecen a la Fundación Larimar.',
};

export default es;
