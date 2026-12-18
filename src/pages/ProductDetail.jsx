import { useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import Container from '../components/layout/Container.jsx'
import Button from '../components/ui/Button.jsx'
import StatusBadge from '../components/ui/StatusBadge.jsx'
import ProductCard from '../components/ui/ProductCard.jsx'
import NotFound from './NotFound.jsx'
import { applyPageMeta } from '../lib/pageMeta.js'
import { useProducts } from '../lib/ProductsContext.jsx'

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

export default function ProductDetail() {
  const { slug } = useParams()
  const { getProduct, status } = useProducts()
  const product = getProduct(slug)

  useEffect(() => {
    if (status === 'loading') return
    if (!product) {
      applyPageMeta({
        title: 'Product not found | ARCLUME LABS',
        description: 'The product you were looking for could not be found on the ARCLUME LABS website.',
        noindex: true,
      })
      return
    }
    applyPageMeta({
      title: `${product.name} | Products | ARCLUME LABS`,
      description: (product.tagline || product.overview).slice(0, 160),
      path: `/products/${product.id}`,
    })
  }, [product, status])

  if (status === 'loading') return <p role="status" className="p-8 text-slate">Loading…</p>
  if (!product) return <NotFound />

  const related = (product.related ?? []).map(getProduct).filter(Boolean)

  return (
    <article aria-labelledby="product-heading" className="py-16 lg:py-24">
      <Container>
        <Link
          to="/products"
          className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-slate transition-colors hover:text-electric"
        >
          <ArrowLeft aria-hidden="true" className="h-4 w-4" />
          All products
        </Link>

        <header className="mt-6 max-w-3xl">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <StatusBadge status={product.status} />
            <p className="label-mono text-slate">{product.category}</p>
          </div>
          <h1 id="product-heading" className="mt-5 text-4xl font-semibold leading-[1.1] sm:text-5xl">
            {product.name}
          </h1>
          {product.tagline && <p className="mt-5 text-lg leading-relaxed text-slate">{product.tagline}</p>}
          <p className="mt-6 leading-relaxed">{product.overview}</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button to={`/?product=${product.id}#contact`}>Request a demo</Button>
            <Button to="/products" variant="secondary">
              All products
            </Button>
          </div>
        </header>

        <div className="mt-14">
          {product.problem && (
            <Block title="The problem it solves">
              <p className="leading-relaxed">{product.problem}</p>
            </Block>
          )}
          {(product.audience?.length > 0 || product.industries?.length > 0) && (
            <Block title="Who it is for">
              {product.audience?.length > 0 && <List items={product.audience} />}
              {product.industries?.length > 0 && (
                <p className="mt-4 text-slate">Industries: {product.industries.join(', ')}</p>
              )}
            </Block>
          )}
          {product.features?.length > 0 && (
            <Block title="Features">
              <List items={product.features} />
            </Block>
          )}
          {product.screenshots?.length > 0 && (
            <Block title="Screenshots">
              <div className="grid gap-5 sm:grid-cols-2">
                {product.screenshots.map((shot) => (
                  <img
                    key={shot.src}
                    src={shot.src}
                    alt={shot.alt}
                    loading="lazy"
                    decoding="async"
                    className="w-full rounded-lg border border-obsidian/10"
                  />
                ))}
              </div>
            </Block>
          )}
          {product.technical?.length > 0 && (
            <Block title="Technical information">
              <dl className="divide-y divide-obsidian/10 border-y border-obsidian/10">
                {product.technical.map((row) => (
                  <div key={row.label} className="grid gap-1 py-3 sm:grid-cols-3">
                    <dt className="label-mono text-slate">{row.label}</dt>
                    <dd className="sm:col-span-2">{row.value}</dd>
                  </div>
                ))}
              </dl>
            </Block>
          )}
          {product.pricing && (
            <Block title="Pricing">
              <p className="leading-relaxed">{product.pricing}</p>
            </Block>
          )}
          {related.length > 0 && (
            <Block title="Related products">
              <div className="grid gap-5 sm:grid-cols-2">
                {related.map((item, index) => (
                  <ProductCard key={item.id} product={item} index={index} />
                ))}
              </div>
            </Block>
          )}
        </div>

        <div className="flex flex-col items-start gap-5 border-t border-obsidian/15 pt-10 sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-xl font-display text-2xl font-medium leading-snug">Want to see {product.name} in action?</p>
          <Button to={`/?product=${product.id}#contact`}>Request a demo</Button>
        </div>
      </Container>
    </article>
  )
}
