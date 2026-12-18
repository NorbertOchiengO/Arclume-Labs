import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import Reveal from './Reveal.jsx'
import StatusBadge from './StatusBadge.jsx'

// Product image when one exists. A typographic preview on the studio's dark surface sits underneath
// and remains the fallback if the image is missing or fails to load.
function Preview({ product }) {
  const [loaded, setLoaded] = useState(false)
  const [failed, setFailed] = useState(false)
  const { bg, fg, accent } = project.palette;
  return (
    <div className="relative h-full w-full">
      <div aria-hidden="true" className="bg-grid-fine flex h-full w-full flex-col justify-between bg-obsidian p-5 text-porcelain sm:p-7">
        <span className="label-mono text-pale">{product.category}</span>
        <p className="font-display text-3xl font-semibold leading-[0.95] tracking-tight sm:text-4xl">{product.name}</p>
      </div>
      {product.image && !failed && (
        <img
          src={product.image}
          alt={`${product.name} product preview`}
          width="1280"
          height="800"
          loading="lazy"
          decoding="async"
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
          className={`absolute inset-0 h-full w-full object-cover object-top transition-opacity duration-500 ${loaded ? 'opacity-100' : 'opacity-0'}`}
        />
      )}
    </div>
  )
}

export default function ProductCard({ product, index = 0 }) {
  return (
    <Reveal delay={Math.min(index * 0.06, 0.2)}>
      <article className="group relative flex h-full flex-col overflow-hidden rounded-lg border border-obsidian/10 bg-paper transition-shadow duration-300 hover:shadow-[0_12px_32px_-16px_rgb(23_26_25/0.25)]">
        <div className="aspect-[16/10] overflow-hidden">
          <Preview product={product} />
        </div>
        <div className="flex flex-1 flex-col gap-3 p-5 sm:p-6">
          <StatusBadge status={product.status} />
          <h3 className="text-xl font-semibold sm:text-2xl">
            <Link
              to={`/products/${product.id}`}
              className="inline-flex items-center gap-2 focus-visible:outline-none after:absolute after:inset-0 after:rounded-lg focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-electric"
            >
              {product.name}
              <ArrowRight aria-hidden="true" className="h-5 w-5 text-electric transition-transform duration-200 group-hover:translate-x-0.5" />
            </Link>
          </h3>
          <p className="leading-relaxed text-slate">{product.tagline || product.overview}</p>
        </div>
      </article>
    </Reveal>
  )
}
