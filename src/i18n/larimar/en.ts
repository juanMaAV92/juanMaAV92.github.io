import type { ClientCaseDict } from '../client-case';

const en: ClientCaseDict = {
  meta: {
    title: 'Fundación Larimar · Client work · Juan Manuel Armero',
    description: 'Web platform for a nonprofit: public website, workshop registration with no account, verifiable certificates and an admin panel.',
  },
  slug: 'fundacion-larimar',
  title: 'From registration to certificate, in one place.',
  lede: 'Web platform for a nonprofit that provides psychosocial support. It presents their work, takes workshop registrations and gives the team one panel to manage it all.',
  facts: [
    { term: 'Client', value: 'Fundación Larimar' },
    { term: 'My work', value: 'Design, development and infrastructure' },
    { term: 'Status', value: 'Launching soon' },
    { term: 'Stack', value: 'Next.js · TypeScript · Supabase · Docker' },
  ],
  need: 'The foundation needed to show its projects and offer workshops with limited seats, without asking people to create an account or relying on a developer to publish.',
  solution: [
    { title: 'Public website', body: 'Projects, workshops and contact, designed to read well on a phone and be found in search.' },
    { title: 'Registration with no account', body: 'People pick a date, leave their details, and their seat is held for a limited time.' },
    { title: 'Verifiable certificates', body: 'Each certificate carries a QR code that anyone can check on the website.' },
    { title: 'Admin panel', body: 'The team publishes workshops, confirms payments, prints attendance lists and downloads reports.' },
  ],
  hero: { caption: 'Website home page', alt: 'Fundación Larimar home page with links to its projects and workshops' },
  shots: [
    { caption: 'Workshops published by the team', alt: 'List of workshops with duration and facilitators' },
    { caption: 'Registration with date, price and seats in view', alt: 'Registration form next to a summary of the chosen date' },
    { caption: 'Public check of a certificate', alt: 'Page confirming that a certificate is valid' },
  ],
  phones: [
    { caption: 'Home page on a phone', alt: 'Website home page on a phone' },
    { caption: 'Registration on a phone', alt: 'Workshop registration on a phone' },
  ],
  inside: {
    title: 'Taking care of the data is part of the design.',
    items: [
      'The database controls the seats, so two people can’t end up with the same spot.',
      'Each registration stores the date and version of the consent the person accepted.',
      'The panel requires an authorized account and checks the session twice before showing any information.',
      'Online payments are integrated and awaiting final testing before launch.',
    ],
  },
  note: 'Screenshots of the real website with fictional data. The brand and content shown in them belong to Fundación Larimar. The website is in Spanish.',
};

export default en;
