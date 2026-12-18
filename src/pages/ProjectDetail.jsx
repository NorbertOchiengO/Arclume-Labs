import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowUpRight } from 'lucide-react'
import Container from '../components/layout/Container.jsx'
import Button from '../components/ui/Button.jsx'
import StatusBadge from '../components/ui/StatusBadge.jsx'
import NotFound from './NotFound.jsx'
import { applyPageMeta } from '../lib/pageMeta.js'
import { projectTypeNotes } from '../data/projects.js'
import { useSiteContent } from '../lib/SiteContent.jsx'

function Block({ title, children }) {
  return (
    <section className="grid gap-5 border-t border-obsidian/15 py-10 lg:grid-cols-12 lg:gap-10">
      <h2 className="text-2xl font-semibold lg:col-span-4">{title}</h2>
      <div className="lg:col-span-8">{children}</div>
    </section>
  )
}

const List = ({ items }) => (
  <ul className="divide-y divide-obsidian/10 border-y border-obsidian/10">
    {items.map((item) => (
      <li key={item} className="py-3 leading-relaxed">
        {item}
      </li>
    ))}
  </ul>
)

export default function ProjectDetail() {
  const { slug } = useParams()
  const { getProject, status } = useSiteContent()
  const project = getProject(slug)
  const [imageFailed, setImageFailed] = useState(false)

  useEffect(() => {
    setImageFailed(false)
    if (status === 'loading') return
    if (!project) {
      applyPageMeta({
        title: 'Project not found | ARCLUME LABS',
        description: 'The project you were looking for could not be found on the ARCLUME LABS website.',
        noindex: true,
      })
      return
    }
    applyPageMeta({
      title: `${project.title} | Work | ARCLUME LABS`,
      description: project.description.slice(0, 160),
      path: `/work/${project.id}`,
    })
  }, [project, status])

  if (!project && status === 'loading') return <p role="status" className="p-8 text-slate">Loading…</p>
  if (!project) return <NotFound />

  return (
    <article aria-labelledby="project-heading" className="py-16 lg:py-24">
      <Container>
        <Link to="/work" className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-slate transition-colors hover:text-electric">
          <ArrowLeft aria-hidden="true" className="h-4 w-4" />
          All projects
        </Link>

        <header className="mt-6 max-w-3xl">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <StatusBadge status={project.type} />
            <p className="label-mono text-slate">{project.category}</p>
          </div>
          <h1 id="project-heading" className="mt-5 text-4xl font-semibold leading-[1.1] sm:text-5xl">
            {project.title}
          </h1>
          <p className="mt-6 text-lg leading-relaxed text-slate">{project.description}</p>
          <p className="mt-4 text-sm leading-relaxed text-slate">{projectTypeNotes[project.type]}</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button
              href={project.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Visit the ${project.title} website (opens in a new tab)`}
            >
              Visit live site
              <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
            </Button>
            {project.sourceUrl && (
              <Button
                href={project.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                variant="secondary"
                aria-label={`${project.title}: source code (opens in a new tab)`}
              >
                Source code
              </Button>
            )}
            {project.altUrl && (
              <Button
                href={project.altUrl}
                target="_blank"
                rel="noopener noreferrer"
                variant="secondary"
                aria-label={`${project.title}: ${project.altLabel.toLowerCase()} (opens in a new tab)`}
              >
                {project.altLabel}
              </Button>
            )}
          </div>
        </header>

        {project.image && !imageFailed && (
          <img
            src={project.image}
            alt={`Screenshot of the ${project.title} website homepage`}
            width="1280"
            height="800"
            decoding="async"
            onError={() => setImageFailed(true)}
            className="mt-12 w-full rounded-lg border border-obsidian/10"
          />
        )}

        <div className="mt-6">
          {project.challenge && (
            <Block title="The challenge">
              <p className="leading-relaxed">{project.challenge}</p>
            </Block>
          )}
          {project.solution && (
            <Block title="The solution">
              <p className="leading-relaxed">{project.solution}</p>
            </Block>
          )}
          {project.highlights?.length > 0 && (
            <Block title="What the site includes">
              <List items={project.highlights} />
            </Block>
          )}
          {project.technologies?.length > 0 && (
            <Block title="Technologies">
              <List items={project.technologies} />
            </Block>
          )}
        </div>

        <div className="flex flex-col items-start gap-5 border-t border-obsidian/15 pt-10 sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-xl font-display text-2xl font-medium leading-snug">Have something worth building?</p>
          <Button to="/#contact">Start a project</Button>
        </div>
      </Container>
    </article>
  )
}
