import type { PondifDict } from './types';

const en: PondifDict = {
  meta: {
    title: 'Pondif: merge, split and edit your PDFs on your computer',
    description:
      'Free app for macOS and Windows: merge, split, organize, compress, convert, watermark and protect your PDFs. Your files never leave your computer.',
  },
  nav: { portfolio: 'Portfolio', download: 'Download' },
  hero: {
    title: 'Your PDFs, without leaving your computer',
    lede: 'Merge, split, organize, compress, convert, watermark and protect your documents with a single app. The name comes from “Puedo dar forma”, Spanish for “I can give shape”.',
    mac: 'Download for Mac',
    windows: 'Download for Windows',
    facts: 'Free, with no ads and no account.',
    beta: 'This is a beta version and may have bugs.',
    how: 'How to install it',
    alt: 'Pondif home with its eight tools',
  },
  zoom: {
    label: 'Enlarge screenshot: ',
    hint: 'Enlarge ⤢',
    dialog: 'Enlarged screenshot',
    close: 'Close',
    prev: 'Previous screenshot',
    next: 'Next screenshot',
  },
  tools: {
    title: 'Eight tools',
    items: [
      { id: 'merge', name: 'Merge PDFs', desc: 'Combine several documents into one, in the order you choose.' },
      { id: 'split', name: 'Split PDF', desc: 'Split it by ranges, page by page or every few pages.' },
      { id: 'organize', name: 'Organize pages', desc: 'Rotate, reorder, delete, extract and duplicate pages.' },
      { id: 'compress', name: 'Compress PDF', desc: 'Choose a target size in MB for one or more PDFs, and Pondif gets as close as it can.' },
      { id: 'images2pdf', name: 'Images to PDF', desc: 'Put JPG and PNG photos in a single PDF, or make one per image.' },
      { id: 'pdf2images', name: 'PDF to images', desc: 'Save each page as a JPG or PNG image.' },
      { id: 'watermark', name: 'Watermark', desc: 'Repeat a text diagonally across every page.' },
      { id: 'protect', name: 'Protect PDF', desc: 'Add or remove the password of one or more PDFs.' },
    ],
  },
  shots: [
    {
      id: 'split',
      title: 'See which file each page goes to',
      text: 'Type the ranges and Pondif marks the pages of each file before you split.',
      alt: 'Split PDF: thumbnails of an agreement with the file each page goes to',
    },
    {
      id: 'watermark',
      title: 'Adjust the watermark on your document',
      text: 'Change the text, size, color and opacity, and see the result on the first page.',
      alt: 'Watermark: the word DRAFT in red over an agreement',
    },
    {
      id: 'images2pdf',
      title: 'Turn your receipts into a single PDF',
      text: 'Add the photos, put them in order and convert them. Each image becomes a page.',
      alt: 'Images to PDF: four receipt photos ready to become one PDF',
    },
  ],
  privacy: {
    title: 'Your files stay with you',
    text: 'Many PDF websites ask you to upload your documents. Pondif does all the work on your computer. It only uses the internet to check for a new version, and never sends your files.',
  },
  install: {
    title: 'How to install it',
    sub: 'The first time you open it, your system shows a security warning because it doesn’t know the developer yet. Make sure you downloaded the installer from this page and follow these steps.',
    mac: [
      'Open the <strong>.dmg</strong> file and drag Pondif to <strong>Applications</strong>.',
      'Open it from Applications and close the macOS warning.',
      'Go to <strong>System Settings</strong>, <strong>Privacy &amp; Security</strong>, and scroll down to Security.',
      'Click <strong>Open Anyway</strong> and confirm with your password or Touch ID.',
    ],
    windows: [
      'Open the <strong>.exe</strong> installer.',
      'If SmartScreen appears, click <strong>More info</strong> and then <strong>Run anyway</strong>.',
      'Follow the installer steps.',
    ],
  },
  faq: {
    title: 'Frequently asked questions',
    items: [
      { q: 'Is it free?', a: 'Yes. It has no ads, usage limits or accounts.' },
      { q: 'Does it work offline?', a: 'Yes. Every tool works without a connection.' },
      { q: 'Which computers does it run on?', a: 'On Macs with Apple or Intel chips, and on Windows.' },
      { q: 'How does it update?', a: 'The app tells you when there is a new version. Download the installer and open it; your settings are kept.' },
    ],
  },
  contact: { title: 'Need a custom app or website?', cta: 'Let’s talk' },
  footer: { by: 'Made by Juan Manuel Armero Viveros' },
};

export default en;
