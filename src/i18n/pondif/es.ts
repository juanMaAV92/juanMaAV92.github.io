import type { PondifDict } from './types';

const es: PondifDict = {
  meta: {
    title: 'Pondif: une, divide y edita tus PDF en tu computador',
    description:
      'App gratis para macOS y Windows: une, divide, organiza, comprime, convierte, marca y protege tus PDF. Tus archivos no salen de tu computador.',
  },
  nav: { portfolio: 'Portafolio', download: 'Descargar' },
  hero: {
    title: 'Tus PDF, sin salir de tu computador',
    lede: 'Une, divide, organiza, comprime, convierte, marca y protege tus documentos con una sola app. Pondif viene de «Puedo dar forma».',
    mac: 'Descargar para Mac',
    windows: 'Descargar para Windows',
    facts: 'Gratis, sin anuncios y sin crear una cuenta.',
    beta: 'Es una versión beta y puede tener errores.',
    how: 'Cómo instalarla',
    alt: 'Inicio de Pondif con sus ocho herramientas',
  },
  zoom: {
    label: 'Ampliar captura: ',
    hint: 'Ampliar ⤢',
    dialog: 'Captura ampliada',
    close: 'Cerrar',
    prev: 'Captura anterior',
    next: 'Captura siguiente',
  },
  tools: {
    title: 'Ocho herramientas',
    items: [
      { id: 'merge', name: 'Unir PDFs', desc: 'Combina varios documentos en uno, en el orden que elijas.' },
      { id: 'split', name: 'Dividir PDF', desc: 'Sepáralo por rangos, página por página o cada cierto número de páginas.' },
      { id: 'organize', name: 'Organizar páginas', desc: 'Rota, reordena, elimina, extrae y duplica páginas.' },
      { id: 'compress', name: 'Comprimir PDF', desc: 'Elige un tamaño objetivo en MB para uno o varios PDF y Pondif se acerca todo lo posible.' },
      { id: 'images2pdf', name: 'Imágenes a PDF', desc: 'Junta fotos JPG y PNG en un solo PDF, o crea uno por imagen.' },
      { id: 'pdf2images', name: 'PDF a imágenes', desc: 'Guarda cada página como una imagen JPG o PNG.' },
      { id: 'watermark', name: 'Marca de agua', desc: 'Repite un texto en diagonal sobre todas las páginas.' },
      { id: 'protect', name: 'Proteger PDF', desc: 'Añade o quita la contraseña de uno o varios PDF.' },
    ],
  },
  shots: [
    {
      id: 'split',
      title: 'Mira a qué archivo va cada página',
      text: 'Escribe los rangos y Pondif marca las páginas de cada archivo antes de dividir.',
      alt: 'Dividir PDF: miniaturas de un contrato con el archivo al que va cada página',
    },
    {
      id: 'watermark',
      title: 'Ajusta la marca sobre tu documento',
      text: 'Cambia el texto, el tamaño, el color y la opacidad, y mira el resultado en la primera página.',
      alt: 'Marca de agua: la palabra BORRADOR en rojo sobre un contrato',
    },
    {
      id: 'images2pdf',
      title: 'Convierte tus recibos en un solo PDF',
      text: 'Añade las fotos, ordénalas y conviértelas. Cada imagen será una página.',
      alt: 'Imágenes a PDF: cuatro fotos de recibos listas para juntarse en un PDF',
    },
  ],
  privacy: {
    title: 'Tus archivos se quedan contigo',
    text: 'Muchas páginas para editar PDF te piden subir tus documentos. Pondif hace todo el trabajo en tu computador. Solo usa internet para revisar si hay una versión nueva, y nunca envía tus archivos.',
  },
  install: {
    title: 'Cómo instalarla',
    sub: 'Al abrirla por primera vez, tu sistema muestra un aviso de seguridad porque todavía no conoce al desarrollador. Comprueba que descargaste el instalador desde esta página y sigue estos pasos.',
    mac: [
      'Abre el archivo <strong>.dmg</strong> y arrastra Pondif a <strong>Aplicaciones</strong>.',
      'Ábrela desde Aplicaciones y cierra el aviso de macOS.',
      'Entra a <strong>Ajustes del Sistema</strong>, <strong>Privacidad y seguridad</strong>, y baja hasta Seguridad.',
      'Pulsa <strong>Abrir igualmente</strong> y confirma con tu contraseña o Touch ID.',
    ],
    windows: [
      'Abre el instalador <strong>.exe</strong>.',
      'Si aparece SmartScreen, pulsa <strong>Más información</strong> y luego <strong>Ejecutar de todas formas</strong>.',
      'Sigue los pasos del instalador.',
    ],
  },
  faq: {
    title: 'Preguntas frecuentes',
    items: [
      { q: '¿Es gratis?', a: 'Sí. No tiene anuncios, límites de uso ni cuentas.' },
      { q: '¿Funciona sin internet?', a: 'Sí. Todas las herramientas funcionan sin conexión.' },
      { q: '¿En qué computadores funciona?', a: 'En Mac, con chip Apple o Intel, y en Windows.' },
      { q: '¿Cómo se actualiza?', a: 'La app te avisa cuando hay una versión nueva. Descargas el instalador y lo abres; tus ajustes se conservan.' },
    ],
  },
  contact: { title: '¿Necesitas una app o una web a la medida?', cta: 'Hablemos' },
  footer: { by: 'Hecha por Juan Manuel Armero Viveros' },
};

export default es;
