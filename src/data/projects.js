// Single source of truth for the portfolio.
//
// Every entry below was checked against the live URL (page title, meta description and
// visible content). Descriptions only state what those pages show.
//
// `type` is an honest label for how the work should be read:
//   - "Concept"        a fictional brand/organisation designed as a portfolio piece
//   - "Portfolio demo" a demonstration the live page itself labels as a demo
//   - "Live website"   a website for a real-looking organisation. Confirm whether this
//                      was client work before describing it as such.
//
// `palette` uses each site's own declared theme colour so previews keep a hint of its identity.
// `image` is the project's screenshot in public/work/ (create them with `npm run screenshots`).
// Until a file exists, or if it fails to load, the card shows a typographic preview instead.
// `technologies` is intentionally omitted: the stacks have not been verified.
//
// Case-study pages (/work/:id) show `description`, `highlights` (a restatement of what the live site
// shows) and the screenshot. Add the optional fields below ONLY with facts you can stand behind;
// each one appears on the page as soon as it is filled in:
//   challenge: 'The problem the client or brief set out to solve.',
//   solution: 'What was built to address it.',
//   technologies: ['React', '...'],

export const projects = [
  {
    id: 'arclume-freight',
    highlights: ['Transportation', 'Warehousing', 'Cargo handling', 'Last-mile delivery', 'Online shipping-quote request'],
    title: 'ARCLUME Freight',
    category: 'Logistics & Transport',
    type: 'Portfolio demo',
    description:
      'A freight and logistics website covering transportation, warehousing, cargo handling and last-mile delivery, with an online shipping-quote request.',
    url: 'https://arclume-freight.vercel.app/',
    featured: true,
    image: '/work/arclume-freight.jpg',
    palette: { bg: '#14263D', fg: '#F6F5F1', accent: '#8FA7FF' },
  },
  {
  id: 'riftora',
  title: 'RIFTORA',
  category: 'Travel & Tourism',
  type: 'Live website',
  description:
    'A travel and experiences platform designed to showcase curated getaways, tours and events, bringing trip discovery and travel management into one digital experience.',
  url: 'https://riftora-mu.vercel.app/',
  featured: true,
  image: '/work/riftora.jpg',
  highlights: [
    'Travel and getaway discovery',
    'Tour and experience listings',
    'Event discovery',
    'Trip management',
    'Administrative management'
  ],
  palette: {
  bg: '#102E2A',
  fg: '#F6F5F1',
  accent: '#D6B779'
},
},
{
  id: 'cbg-industries',
  title: 'CBG Industries Ltd',
  category: 'Industrial & Manufacturing',
  type: 'Live website',
  description:
    'A corporate website and industrial materials catalogue designed to introduce CBG Industries, showcase product categories and provide a channel for prospective customers to make supply enquiries.',
  url: 'https://cbgindustries-ltd.vercel.app/',
  featured: true,
  image: '/work/cbg-industries.jpg',
  highlights: [
    'Corporate company profile',
    'Industrial materials catalogue',
    'Product category exploration',
    'Product enquiry pathways',
    'Quote request interface'
  ],
  palette: {
  bg: '#172B3D',
  fg: '#F6F5F1',
  accent: '#65B5D8'
},
},
  {
    id: 'novacare-health-centre',
    highlights: ['Services', 'Sample clinicians', 'Demonstration appointment request'],
    title: 'NovaCare Health Centre',
    category: 'Healthcare',
    type: 'Concept',
    description:
      'A healthcare website for a fictional health centre: services, sample clinicians and a demonstration appointment request.',
    url: 'https://nova-care-health-center.vercel.app/',
    featured: true,
    image: '/work/novacare-health-centre.jpg',
    palette: { bg: '#176B61', fg: '#F6F5F1', accent: '#BFEBE3' },
  },
  {
    id: 'imara-impact-foundation',
    highlights: ['Programs', 'Ways to get involved', 'Focus on youth empowerment, education access and sustainable livelihoods'],
    title: 'Imara Impact Foundation',
    category: 'Nonprofit & Impact',
    type: 'Concept',
    description:
      'A nonprofit website for a fictional foundation focused on youth empowerment, education access and sustainable livelihoods, with programs and ways to get involved.',
    url: 'https://imara-impact-foundation.vercel.app/',
    featured: true,
    image: '/work/imara-impact-foundation.jpg',
    palette: { bg: '#173C2B', fg: '#F6F5F1', accent: '#C9E7B4' },
  },
  {
    id: 'thousand-sunny-resort',
    highlights: ['Sample rooms', 'Experiences', 'Dining', 'Demonstration stay enquiry'],
    title: 'Thousand Sunny Resort',
    category: 'Hospitality & Resorts',
    type: 'Concept',
    description:
      'A fictional boutique resort: sample rooms, experiences and dining, with a demonstration stay enquiry.',
    url: 'https://thousand-sunny-resort.vercel.app/',
    // The same project exists as an earlier, more expansive version (suites, weddings,
    // meetings, experiences and wellness). It is linked as a secondary reference, not
    // listed as a separate project.
    altUrl: 'https://thousand-sunny-henna.vercel.app/',
    altLabel: 'Earlier version',
    featured: true,
    image: '/work/thousand-sunny-resort.jpg',
    palette: { bg: '#123B36', fg: '#F6F5F1', accent: '#E8C88A' },
  },
  {
    id: 'wings-of-freedom',
    highlights: ['Flight search', 'Fare deals', 'Destinations', 'Cabin classes', 'Loyalty program'],
    title: 'Wings of Freedom',
    category: 'Aviation & Travel',
    type: 'Concept',
    description:
      'An airline website built around flight search, fare deals, destinations, cabin classes and a loyalty program.',
    url: 'https://wings-of-freedom-lovat.vercel.app/',
    featured: false,
    image: '/work/wings-of-freedom.jpg',
    palette: { bg: '#101A2E', fg: '#F6F5F1', accent: '#8FA7FF' },
  },
  {
    id: 'winrose-pharma',
    highlights: ['Services', 'Opening hours', 'Location', 'Medicine requests sent through WhatsApp'],
    title: 'Winrose Pharma',
    category: 'Pharmacy & Healthcare',
    type: 'Live website',
    description:
      'A website for a community pharmacy in Utawala, Nairobi: services, opening hours, location, and medicine requests sent through WhatsApp.',
    url: 'https://winrose-pharma.vercel.app/',
    featured: false,
    image: '/work/winrose-pharma.jpg',
    palette: { bg: '#0F6B58', fg: '#F6F5F1', accent: '#BFEBE3' },
  },
]

export const featuredProjects = projects.filter((project) => project.featured)

// Plain-language explanation of each project type, shown on the case-study page.
export const projectTypeNotes = {
  Concept: 'A concept: a fictional organisation designed as a portfolio piece. It is not a client project.',
  'Portfolio demo': 'A portfolio demonstration. Its own website labels it as a demo.',
  'Live website': 'A live website you can visit.',
}

export const getProject = (id) => projects.find((project) => project.id === id)
