import type { ClientCaseDict } from '../client-case';

const en: ClientCaseDict = {
  meta: {
    title: 'Fundación Larimar · Client work · Juan Manuel Armero',
    description: 'Web platform for a nonprofit: public website, workshop registration without an account, verifiable certificates and an admin panel.',
  },
  slug: 'fundacion-larimar',
  title: 'Website and workshop registration for Fundación Larimar',
  lede: 'I designed and built the platform for a nonprofit that provides psychosocial support. The website presents its work and takes workshop registrations, and the team runs it from an admin panel.',
  facts: [
    { term: 'Client', value: 'Fundación Larimar' },
    { term: 'My work', value: 'Design, development and infrastructure' },
    { term: 'Status', value: 'Launching soon' },
    { term: 'Stack', value: 'Next.js · TypeScript · Supabase · Docker' },
  ],
  need: 'The foundation needed to show its projects and offer workshops with limited seats, without asking people to create an account or relying on a developer to publish.',
  solution: [
    { title: 'Public website', body: 'Projects, workshops and contact. It reads well on a phone and is set up to be found in search.' },
    { title: 'Registration without an account', body: 'People pick a date, leave their details, and their seat is held for a limited time.' },
    { title: 'Verifiable certificates', body: 'Each certificate carries a QR code that anyone can check on the website.' },
    { title: 'Admin panel', body: 'The team publishes workshops, confirms payments, prints attendance lists and downloads reports.' },
  ],
  hero: { caption: 'Website home page', alt: 'Fundación Larimar home page with links to its projects and workshops' },
  shots: [
    { caption: 'Workshops published by the team', alt: 'List of workshops with duration and facilitators' },
    { caption: 'Registration page with date, price and available seats', alt: 'Registration form next to a summary of the chosen date' },
    { caption: 'Checking a certificate on the public site', alt: 'Page confirming that a certificate is valid' },
  ],
  phones: [
    { caption: 'Home page on a phone', alt: 'Website home page on a phone' },
    { caption: 'Registration on a phone', alt: 'Workshop registration on a phone' },
  ],
  inside: {
    title: 'Seats, data and payments',
    items: [
      'The database controls the seats, so a workshop can’t be overbooked.',
      'Each registration stores the date and version of the consent the person accepted.',
      'The panel requires an authorized account and checks the session again before showing any information.',
      'Online payments are integrated and awaiting final testing before launch.',
    ],
  },
  note: 'Screenshots of the real website with fictional data. The brand and content shown in them belong to Fundación Larimar. The website is in Spanish.',
};

export default en;
