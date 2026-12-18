import Container from '../components/layout/Container.jsx'
import SectionHeading from '../components/ui/SectionHeading.jsx'
import Accordion from '../components/ui/Accordion.jsx'
import Button from '../components/ui/Button.jsx'
import { Link } from 'react-router-dom'
import { faqCategories } from '../data/faqs.js'
import { useFaqs } from '../lib/useFaqs.js'

export default function Faq() {
  const { faqs, status } = useFaqs()
  const groups = faqCategories
    .map((category) => ({ ...category, items: faqs.filter((faq) => faq.category === category.id) }))
    .filter((group) => group.items.length > 0)

  // Structured data mirrors exactly what is visible on the page.
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: { '@type': 'Answer', text: faq.answer.join(' ') },
    })),
  }

  return (
    <section aria-labelledby="faq-heading" className="py-16 lg:py-24">
      <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
      <Container>
        <SectionHeading id="faq-heading" label="FAQ" title="Answers before you ask.">
          Common questions about working with ARCLUME LABS. Pricing depends on what you need, so these answers
          explain how things work rather than quote figures.
        </SectionHeading>

        {status === 'loading' ? (
          <p role="status" className="mt-12 text-slate">Loading…</p>
        ) : (
          <>
        <nav aria-label="FAQ categories" className="mt-10 flex flex-wrap gap-2">
          {groups.map((group) => (
            <Link
              key={group.id}
              to={`/faq#${group.id}`}
              className="inline-flex min-h-11 items-center rounded-md border border-obsidian/25 px-4 text-sm font-medium transition-colors duration-200 hover:border-obsidian hover:bg-paper"
            >
              {group.title}
            </Link>
          ))}
        </nav>

        <div className="mt-12 space-y-14 lg:mt-16">
          {groups.map((group) => (
            <section
              key={group.id}
              id={group.id}
              tabIndex={-1}
              aria-labelledby={`${group.id}-heading`}
              className="scroll-mt-24 outline-none lg:scroll-mt-28"
            >
              <h2 id={`${group.id}-heading`} className="mb-5 text-2xl font-semibold sm:text-3xl">
                {group.title}
              </h2>
              <Accordion items={group.items} idPrefix={group.id} />
            </section>
          ))}
        </div>

          </>
        )}

        <div className="mt-16 flex flex-col items-start gap-5 border-t border-obsidian/15 pt-10 sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-xl font-display text-2xl font-medium leading-snug">Still have questions? Contact our team.</p>
          <Button to="/#contact">Contact us</Button>
        </div>
      </Container>
    </section>
  )
}
