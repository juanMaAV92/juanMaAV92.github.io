import type { Lang } from '../i18n/site';

/** Texto traducido: una entrada por idioma del sitio. */
export type Localized = Record<Lang, string>;

export type Repo = {
  /** display name (usually matches the repo name) */
  name: string;
  /** short, one-line description */
  description: Localized;
  /** repository or demo URL */
  url: string;
  /** stack tags — rendered as [tag] */
  tags: string[];
  /** optional: marks the repo as featured (highlighted) */
  featured?: boolean;
  /** optional: internal product page, as its English path (e.g. "/pdf-tool"). If set, the card opens this page (in the current language) instead of the repo. */
  page?: string;
  /** optional portfolio context shown under the repository description */
  context?: Localized;
};

export type Job = {
  /** role / title */
  role: Localized;
  /** company name */
  company: string;
  /** optional: company website — si se omite, se renderiza como texto plano */
  companyUrl?: string;
  /** period, e.g. "2023 — Present" */
  period: Localized;
  /** one line of impact — what you owned or shipped */
  summary: Localized;
  /** stack/context tags */
  tags?: string[];
};

// ─────────────────────────────────────────────────────────────
// EXPERIENCE — rellena estos datos (empresa, fechas, 1 línea de logro).
// El orden aquí es el orden en pantalla (más reciente primero).
// ─────────────────────────────────────────────────────────────
export const experience: Job[] = [
  {
    role: { en: 'Technology Lead', es: 'Líder de tecnología' },
    company: 'Naowee',
    companyUrl: 'https://www.naowee.com/',
    period: { en: '2025 — Present', es: '2025 — Actualidad' },
    summary: {
      en: 'I designed the architecture our projects share, the CI/CD tools that speed up deployments and the team’s delivery processes. I still write backend code.',
      es: 'Diseñé la arquitectura que comparten los proyectos, las herramientas de CI/CD que agilizan los despliegues y los procesos de entrega del equipo. Sigo programando en el backend.',
    },
    tags: ['Go', 'Kotlin', 'AWS', 'CI/CD'],
  },
  {
    role: { en: 'Backend Developer', es: 'Backend Developer' },
    company: 'Yuno',
    companyUrl: 'https://y.uno/es',
    period: { en: '2023 — 2025', es: '2023 — 2025' },
    summary: {
      en: 'I worked on two payment teams. On core-payment, I built payment orchestrations (Google Pay, PIX, cards) and features like installments. On checkout-payment, I owned the backend for the mobile SDKs, including the logging and event pipelines we used to debug production and the checkout styles served from the backend. I was also part of the on-call rotation for payment incidents.',
      es: 'Trabajé en dos equipos de pagos. En core-payment construí orquestaciones de pago (Google Pay, PIX, tarjetas) y funcionalidades como las cuotas. En checkout-payment fui responsable del backend de los SDK móviles, con los logs y eventos que usábamos para depurar en producción y los estilos del checkout definidos desde el backend. También hice turnos de guardia para atender incidentes de pagos.',
    },
    tags: ['Go', 'Kotlin', 'Vert.x', 'Payments'],
  },
  {
    role: {
      en: 'Instrumentation Engineer, Dams & Civil Infrastructure',
      es: 'Ingeniero de instrumentación, presas e infraestructura civil',
    },
    company: 'Celsia Energía',
    companyUrl: 'https://www.celsia.com/es/',
    period: { en: '2019 — 2023', es: '2019 — 2023' },
    summary: {
      en: 'I was responsible for the dam safety instrumentation and control program at hydroelectric plants. I modernized geodetic and hydroclimatological monitoring (sensors, processing and communications) and managed engineering projects from start to finish.',
      es: 'Fui responsable del programa de instrumentación y control para la seguridad de presas en centrales hidroeléctricas. Modernicé el monitoreo geodésico e hidroclimatológico (sensores, procesamiento y comunicaciones) y gestioné proyectos de ingeniería de principio a fin.',
    },
    tags: ['Instrumentation', 'Data', 'Control', 'Project Mgmt'],
  },
  {
    role: {
      en: 'Automation Instructor & Research Engineer',
      es: 'Instructor de automatización e ingeniero investigador',
    },
    company: 'SENA — CEAI',
    companyUrl: 'https://www.sena.edu.co/es-co/Paginas/default.aspx',
    period: { en: '2016 — 2018', es: '2016 — 2018' },
    summary: {
      en: 'I taught industrial automation (pneumatics, hydraulics, electrical systems and process control with PLCs) and led applied research on tuning PID controllers for continuous process plants.',
      es: 'Enseñé automatización industrial (neumática, hidráulica, electricidad y control de procesos con PLC) y lideré una investigación aplicada sobre cómo sintonizar controladores PID en plantas de proceso continuo.',
    },
    tags: ['PLC', 'Process Control', 'Research', 'Teaching'],
  },
];

// ─────────────────────────────────────────────────────────────
// PROJECTS — productos / apps que has construido.
// ─────────────────────────────────────────────────────────────
export const projects: Repo[] = [
  {
    name: 'Fundación Larimar',
    description: {
      en: 'Website for a nonprofit that provides psychosocial support, with workshop registration, verifiable certificates and an admin panel for the team.',
      es: 'Sitio web para una fundación de acompañamiento psicosocial, con inscripción a talleres, certificados verificables y un panel para que el equipo lo administre.',
    },
    url: '/larimar',
    tags: ['Next.js', 'TypeScript', 'Supabase'],
    featured: true,
    page: '/larimar',
    context: {
      en: 'Client work · launching soon',
      es: 'Trabajo para cliente · próximo lanzamiento',
    },
  },
  {
    name: 'cuentas-claras',
    description: {
      en: 'Budgeting and investments app that replaced a family spreadsheet. It runs on a private server and access is by invitation only. Built in TypeScript with React, Hono and SQLite.',
      es: 'App de presupuesto e inversiones que reemplazó una hoja de cálculo familiar. Corre en un servidor propio y se entra solo por invitación. Hecha en TypeScript con React, Hono y SQLite.',
    },
    url: '/cuentas-claras',
    tags: ['TypeScript', 'Hono', 'SQLite', 'PWA'],
    featured: true,
    page: '/cuentas-claras',
    context: {
      en: 'Product · personal & shared finances · in real use',
      es: 'Producto · finanzas personales y compartidas · en uso real',
    },
  },
  {
    name: 'pdf-tool',
    description: {
      en: 'Compress, merge, protect and watermark PDFs without an internet connection, from a desktop app or the command line. Built in Python, with releases for macOS and Windows.',
      es: 'Comprime, une, protege y pone marcas de agua a tus PDF sin conexión, desde una app de escritorio o la línea de comandos. Hecha en Python, con versiones para macOS y Windows.',
    },
    url: 'https://github.com/juanMaAV92/pdf-tool',
    tags: ['Python', 'Flet', 'CLI', 'PyPI'],
    featured: true,
    page: '/pdf-tool',
    context: {
      en: 'Desktop app + CLI · works offline · open source',
      es: 'App de escritorio + CLI · PDFs sin salir de tu equipo · código abierto',
    },
  },
  {
    name: 'mermaid-styler',
    description: {
      en: 'Paste an AI-generated Mermaid diagram, adjust how it looks and export it as SVG or PNG without uploading it anywhere.',
      es: 'Pega el código de un diagrama Mermaid generado con IA, ajusta su apariencia y expórtalo como SVG o PNG sin subirlo a ningún lado.',
    },
    url: 'https://github.com/juanMaAV92/mermaid-styler',
    tags: ['Astro', 'Mermaid', 'SVG/PNG'],
    page: '/mermaid-styler',
    context: {
      en: 'Developer tool · local-first · deployed',
      es: 'Herramienta para devs · local-first · desplegada',
    },
  },
  {
    name: 'pulso',
    description: {
      en: 'An AI bot that books appointments and handles WhatsApp conversations for local service businesses. It’s an MVP in Go and Next.js with an event-driven architecture.',
      es: 'Un bot con IA que agenda citas y atiende conversaciones de WhatsApp para negocios de servicios locales. Es un MVP en Go y Next.js con arquitectura orientada a eventos.',
    },
    url: '/pulso',
    tags: ['Go', 'Next.js', 'AI', 'WhatsApp'],
    page: '/pulso',
    context: {
      en: 'Product · local service businesses · MVP, paused',
      es: 'Producto · negocios de servicios locales · MVP en pausa',
    },
  },
];

// ─────────────────────────────────────────────────────────────
// OPEN SOURCE — librerías y plantillas reutilizables (repos de interés).
// ─────────────────────────────────────────────────────────────
export const libraries: Repo[] = [
  {
    name: 'go-utils',
    description: {
      en: 'Go library with the pieces a production service usually needs: structured logging, OpenTelemetry tracing, typed errors, data adapters and messaging. Interface-based and configured through environment variables.',
      es: 'Librería de Go con lo que suele necesitar un servicio en producción: logs estructurados, trazas con OpenTelemetry, errores tipados, adaptadores de datos y mensajería. Trabaja con interfaces y se configura con variables de entorno.',
    },
    url: 'https://github.com/juanMaAV92/go-utils',
    tags: ['Go', 'Library', 'Observability'],
    featured: true,
    page: '/go-utils',
    context: {
      en: 'Library · observable Go services · open source',
      es: 'Librería · servicios Go observables · código abierto',
    },
  },
  {
    name: 'kotlin-utils',
    description: {
      en: 'Kotlin/JVM library for sagas, concurrent tasks, retries, validation, typed errors, and JSON logging.',
      es: 'Librería Kotlin/JVM para sagas, tareas concurrentes, reintentos, validación, errores tipados y logs JSON.',
    },
    url: 'https://github.com/juanMaAV92/kotlin-utils',
    tags: ['Kotlin', 'Library', 'JVM'],
    featured: true,
    page: '/kotlin-utils',
    context: {
      en: 'Library · Kotlin/JVM teams · open source',
      es: 'Librería · equipos Kotlin/JVM · código abierto',
    },
  },
  {
    name: 'go-echo-blueprint',
    description: {
      en: 'Microservice template for Echo, built on go-utils. Includes graceful shutdown, OpenTelemetry tracing, health checks and identity middleware.',
      es: 'Plantilla de microservicio en Echo, basada en go-utils. Incluye apagado ordenado, trazas con OpenTelemetry, health checks y middleware de identidad.',
    },
    url: 'https://github.com/juanMaAV92/go-echo-blueprint',
    tags: ['Go', 'Echo', 'Template'],
  },
  {
    name: 'kotlin-quarkus-blueprint',
    description: {
      en: 'Quarkus and Kotlin microservice template with hexagonal architecture, PostgreSQL, and an outbox, built on kotlin-utils.',
      es: 'Plantilla de microservicio en Quarkus y Kotlin con arquitectura hexagonal, PostgreSQL y outbox, basada en kotlin-utils.',
    },
    url: 'https://github.com/juanMaAV92/kotlin-quarkus-blueprint',
    tags: ['Kotlin', 'Quarkus', 'Hexagonal'],
  },
];

/** Tech stack — rendered as a strip of tags. */
export const stack: string[] = [
  'Go', 'Kotlin', 'Python', 'TypeScript',
  'Echo', 'Spring Boot', 'Vert.x', 'Quarkus', 'FastAPI', 'React', 'Next.js',
  'PostgreSQL', 'MongoDB', 'Redis', 'Kafka', 'SQS/SNS',
  'AWS', 'Terraform', 'Docker', 'GitHub Actions', 'OpenTelemetry', 'Datadog',
];

export const profile = {
  handle: 'juanMaAV92',
  name: 'Juan Manuel',
  surname: 'Armero Viveros',
  roles: {
    en: ['technology lead', 'software architecture', 'backend'],
    es: ['líder de tecnología', 'arquitectura de software', 'backend'],
  } satisfies Record<Lang, string[]>,
  /** presentación; también es la meta description y el JSON-LD */
  blurb: {
    en: 'I’m the Technology Lead at Naowee, where we build platforms for social-impact initiatives in Colombian sport. Before that I worked on payment orchestration at Yuno and on hydroelectric dam safety, where I learned to think first about what can fail.',
    es: 'Soy líder de tecnología en Naowee, donde desarrollamos plataformas para iniciativas de impacto social en el deporte colombiano. Antes trabajé en la orquestación de pagos de Yuno y en la seguridad de presas hidroeléctricas, donde aprendí a pensar primero en lo que puede fallar.',
  } satisfies Localized,
  /** trabajo independiente: segundo párrafo de la presentación */
  independent: {
    en: 'I also take on independent work, designing and building websites, apps and custom software.',
    es: 'Por mi cuenta diseño y desarrollo sitios web, aplicaciones y sistemas a la medida.',
  } satisfies Localized,
  /** invitación de la sección de contacto */
  invitation: {
    en: 'Have a product or a website in mind? Tell me what you need.',
    es: '¿Tienes un producto o una página en mente? Cuéntame qué necesitas.',
  } satisfies Localized,
  /** enlaces directos (perfiles públicos, no se exponen datos sensibles) */
  links: [
    { label: 'github', url: 'https://github.com/juanMaAV92' },
    { label: 'linkedin', url: 'https://www.linkedin.com/in/juanmaav92/' },
  ],
};

// ─────────────────────────────────────────────────────────────
// Web3Forms — pega aquí tu access key (gratis, sin cuenta) de https://web3forms.com
// Tu email vive solo en Web3Forms; nunca aparece en el código.
// Mientras sea el placeholder, el formulario mostrará un aviso.
// ─────────────────────────────────────────────────────────────
export const web3formsKey = 'a325c339-0529-4f78-9f68-66872f2fa405';
