import { business } from './business.js'

// Frequently asked questions. Answers only state what the website itself already says, or point the
// visitor to an enquiry. Nothing here promises response times, warranties, uptime or prices.
//
// Shape matches what the admin dashboard will manage later: category, question, answer, order
// (the position in this list) and published. `published: false` hides an entry everywhere.
// Entries marked `needs` are hidden until the studio supplies a verified answer.

export const faqCategories = [
  { id: 'general', title: 'General' },
  { id: 'websites-software', title: 'Websites and software' },
  { id: 'products-systems', title: 'Products and systems' },
  { id: 'pricing-payments', title: 'Pricing and payments' },
  { id: 'delivery-support', title: 'Delivery and support' },
]

const email = business.email

export const faqs = [
  // General
  {
    category: 'general',
    question: 'What is ARCLUME LABS?',
    answer: ['ARCLUME LABS is an independent technology and digital studio working across software, systems, infrastructure, and creative design.'],
  },
  {
    category: 'general',
    question: 'What services does ARCLUME LABS provide?',
    answer: ['Five areas: Digital & Software, Systems & ERP, Infrastructure, Creative & Identity, and Technology Services. The Services section lists what each one includes.'],
    link: { label: 'See our services', to: '/#services' },
  },
  {
    category: 'general',
    question: 'Where is ARCLUME LABS based?',
    answer: [],
    published: false,
    needs: 'Studio location, as the company wants it published.',
  },
  {
    category: 'general',
    question: 'Does ARCLUME LABS work with international clients?',
    answer: [],
    published: false,
    needs: 'Confirmation of whether and where the studio takes on clients outside its home market.',
  },
  {
    category: 'general',
    question: 'What industries does the company serve?',
    answer: [
      'The projects on our Work page cover logistics, healthcare, nonprofit, hospitality, aviation and pharmacy. Most are concept or demonstration projects, and each one is labelled to show which. If your industry is not listed, send an enquiry and describe what you need.',
    ],
    link: { label: 'View our work', to: '/work' },
  },
  {
    category: 'general',
    question: 'Is ARCLUME LABS a registered company?',
    answer: [`Registration details are not published on this website. If you need them, ask through the contact form or at ${email}.`],
  },
  {
    category: 'general',
    question: 'How can I contact ARCLUME LABS?',
    answer: [`Email ${email}, call one of the numbers in the footer, message us on WhatsApp, or use the contact form.`],
    link: { label: 'Go to the contact form', to: '/#contact' },
  },

  // Websites and software
  {
    category: 'websites-software',
    question: 'How much does it cost to develop a website?',
    answer: ['It depends on the scope: the number of pages, the features, the content and any integrations. We do not publish fixed prices. Describe your project in an enquiry to discuss cost.'],
  },
  {
    category: 'websites-software',
    question: 'How long does it take to develop a website?',
    answer: ['That depends on size and complexity, and on how quickly content and feedback arrive. A timeline is discussed once your requirements are clear.'],
  },
  {
    category: 'websites-software',
    question: 'Do you develop custom websites or use templates?',
    answer: ['We build custom websites and web applications designed around real business needs. If you have preferences about the approach, mention them in your enquiry.'],
  },
  {
    category: 'websites-software',
    question: 'Can you redesign or improve an existing website?',
    answer: ['Send us the address of your current site and what you would like to improve, and we will discuss what is possible.'],
  },
  {
    category: 'websites-software',
    question: 'Do you develop web applications and custom software?',
    answer: ['Yes. Web applications, internal platforms, custom software and API integrations are part of our Digital & Software service.'],
  },
  {
    category: 'websites-software',
    question: 'Will my website work on mobile devices?',
    answer: ['The websites we build are designed to work across screen sizes, from phones to desktop computers.'],
  },
  {
    category: 'websites-software',
    question: 'Can I update my website content myself?',
    answer: ['That depends on how the site is built. If it matters to you, say so in your enquiry so it can be planned from the start.'],
  },
  {
    category: 'websites-software',
    question: 'Do you provide website hosting and domain registration?',
    answer: ['Hosting and deployment are part of our Systems & ERP service. Ask in your enquiry what your project needs, including your domain name.'],
  },
  {
    category: 'websites-software',
    question: 'Will I own my website after development?',
    answer: ['Ownership and licensing terms should be confirmed with us before a project begins. Please raise this in your enquiry.'],
  },
  {
    category: 'websites-software',
    question: 'Do you provide website maintenance and technical support?',
    answer: ['Ongoing maintenance and IT support are listed under our Technology Services. Scope and terms are discussed for each project.'],
  },

  // Products and systems
  {
    category: 'products-systems',
    question: 'What software products does ARCLUME LABS offer?',
    answer: ['Products are listed on the Products page together with their status. If a product is not listed there, it is not available yet.'],
    link: { label: 'View products', to: '/products' },
  },
  {
    category: 'products-systems',
    question: 'Can I request a demonstration of a product?',
    answer: ['Use the request-a-demo action on a product page where one is offered, or send an enquiry through the contact form and name the product.'],
  },
  {
    category: 'products-systems',
    question: 'Do you develop custom ERP systems?',
    answer: ['ERP solutions and connected business systems are part of our Systems & ERP service. Tell us how your business works and what you need to manage.'],
  },
  {
    category: 'products-systems',
    question: 'Can your systems be customised to suit my business?',
    answer: ['Our Systems & ERP work is built around how a business operates. For a specific product, ask in your enquiry what can be configured.'],
  },
  {
    category: 'products-systems',
    question: 'Do you provide implementation and training?',
    answer: ['Our process includes deployment and ongoing support. If your team needs training, mention it in your enquiry so it can be scoped.'],
    link: { label: 'See our process', to: '/#process' },
  },
  {
    category: 'products-systems',
    question: 'Can your software integrate with existing business systems?',
    answer: ['API and system integrations are part of what we offer. What is possible depends on the systems involved, so describe them in your enquiry.'],
  },
  {
    category: 'products-systems',
    question: 'How do I report a technical issue?',
    answer: [`Email ${email} with the website or product concerned, what you expected, what happened instead, and screenshots if you have them.`],
  },

  // Pricing and payments
  {
    category: 'pricing-payments',
    question: 'How do I get a quotation?',
    answer: ['Send an enquiry through the contact form. Describe what you need, add a budget range if you have one, and mention any deadline. We use that to discuss scope and cost with you.'],
    link: { label: 'Send an enquiry', to: '/#contact' },
  },
  {
    category: 'pricing-payments',
    question: 'Do you require a deposit before starting a project?',
    answer: ['Payment terms are discussed for each project. Ask about deposits and payment schedules when you send your enquiry.'],
  },
  {
    category: 'pricing-payments',
    question: 'What payment methods do you accept?',
    answer: ['We have not published a list of payment methods. Ask in your enquiry which options are available for your project.'],
  },
  {
    category: 'pricing-payments',
    question: 'Can I request a customised package?',
    answer: ['Because pricing depends on requirements, proposals are shaped around what you need. Describe it in an enquiry.'],
  },
  {
    category: 'pricing-payments',
    question: 'Are maintenance and hosting included in development costs?',
    answer: ['Do not assume either way. Whether they are included or separate is confirmed for each project, so ask when you request a quotation.'],
  },
  {
    category: 'pricing-payments',
    question: 'Are there recurring subscription fees for your products?',
    answer: ['Product pricing, including whether any recurring fees apply, appears on a product page once it is confirmed. Contact us for current details.'],
  },

  // Delivery and support
  {
    category: 'delivery-support',
    question: 'What happens after I submit an enquiry?',
    answer: ['Your enquiry reaches our team, and we reply to the email address you gave to talk through your requirements.'],
  },
  {
    category: 'delivery-support',
    question: 'Will I receive updates during development?',
    answer: ['Our process builds the solution iteratively, with testing along the way. How often you receive updates is agreed for each project.'],
  },
  {
    category: 'delivery-support',
    question: 'Can I request changes during a project?',
    answer: ['Feedback can shape the work, because we build iteratively. How a change affects scope, cost and timing is discussed when you ask for it.'],
  },
  {
    category: 'delivery-support',
    question: 'What happens if I experience a problem after launch?',
    answer: [`Our process ends with a Support step. Email ${email} and describe the problem, including what you expected and what happened.`],
  },
  {
    category: 'delivery-support',
    question: 'Do you offer ongoing maintenance?',
    answer: ['Yes. Ongoing maintenance, software updates and system optimisation are listed under Technology Services.'],
    link: { label: 'See our services', to: '/#services' },
  },
  {
    category: 'delivery-support',
    question: 'How do I request technical support?',
    answer: [`Email ${email} with the website or system concerned and a description of what is going wrong, or use the contact form.`],
  },
  {
    category: 'delivery-support',
    question: 'Do you work with businesses on long-term technology projects?',
    answer: ['Our approach does not end at launch: the final step of our process is to maintain, improve and adapt the solution as needs evolve.'],
  },
]

export const publishedFaqs = () => faqs.filter((faq) => faq.published !== false && faq.answer.length > 0)
