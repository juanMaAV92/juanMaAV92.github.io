import type { PondifDict } from './types';

const es: PondifDict = {
  meta: {
    title: 'Pondif: une, divide y protege tus PDF en tu computador',
    description:
      'App gratis para macOS y Windows: une, divide, organiza, comprime, convierte, marca y protege tus PDF. Tus archivos no salen de tu computador.',
  },
  nav: { portfolio: 'Portafolio', download: 'Descargar' },
  hero: {
    title: 'Une, divide y protege tus PDF sin subirlos a internet',
    lede: 'Pondif es una app para Mac y Windows que funciona sin internet. Úsala para juntar documentos, sacar las páginas que necesitas o ponerle contraseña a un archivo.',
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
      { id: 'compress', name: 'Comprimir PDF', desc: 'Indica cuántos MB quieres que pese cada PDF y Pondif se acerca lo más posible.' },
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
    title: 'Tus archivos se quedan en tu computador',
    text: 'Pondif los procesa ahí mismo y nunca los envía. Solo se conecta a internet para revisar si hay una versión nueva.',
  },
  install: {
    title: 'Cómo instalarla',
    sub: 'La primera vez puede aparecer un aviso de seguridad, porque tu sistema no reconoce al desarrollador. Antes de seguir, revisa que hayas descargado el instalador desde esta página.',
    mac: [
      'Abre el archivo <strong>.dmg</strong> y arrastra Pondif a <strong>Aplicaciones</strong>.',
      'Ábrela desde Aplicaciones y cierra el aviso de macOS.',
      'Entra a <strong>Configuración del Sistema</strong>, <strong>Privacidad y seguridad</strong>, y baja hasta Seguridad.',
      'Haz clic en <strong>Abrir de todos modos</strong> y confirma con tu contraseña o Touch ID.',
    ],
    windows: [
      'Abre el instalador <strong>.exe</strong>.',
      'Si aparece SmartScreen, haz clic en <strong>Más información</strong> y luego en <strong>Ejecutar de todas formas</strong>.',
      'Sigue los pasos del instalador.',
    ],
  },
  faq: {
    title: 'Preguntas frecuentes',
    items: [
      { q: '¿Es gratis?', a: 'Sí. No hay anuncios ni límites de uso, y no tienes que registrarte.' },
      { q: '¿Funciona sin internet?', a: 'Sí. Todas las herramientas funcionan sin conexión.' },
      { q: '¿En qué computadores funciona?', a: 'En Mac, con chip Apple o Intel, y en Windows.' },
      { q: '¿Cómo se actualiza?', a: 'La app te avisa cuando hay una versión nueva. Descargas el instalador y lo abres; tus ajustes se conservan.' },
    ],
  },
  contact: { title: '¿Necesitas una app o una web a la medida?', cta: 'Hablemos' },
  footer: { by: 'Hecha por Juan Manuel Armero Viveros' },
};

export default es;
