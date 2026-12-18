import Container from '../components/layout/Container.jsx'
import SectionHeading from '../components/ui/SectionHeading.jsx'
import ProductCard from '../components/ui/ProductCard.jsx'
import Button from '../components/ui/Button.jsx'
import { useProducts } from '../lib/ProductsContext.jsx'

export default function Products() {
  const { products, status } = useProducts()
  const categories = [...new Set(products.map((product) => product.category))]

  return (
    <section aria-labelledby="products-heading" className="py-16 lg:py-24">
      <Container>
        <SectionHeading id="products-heading" label="Products" title="Software we build and maintain.">
          Products are software that ARCLUME LABS develops itself. Websites and systems built for clients, and
          concept demonstrations, are listed separately under Work.
        </SectionHeading>

        {status === 'loading' ? (
          <p role="status" className="mt-12 text-slate">Loading products…</p>
        ) : products.length === 0 ? (
          <div className="mt-12 rounded-lg border border-obsidian/10 bg-paper p-6 sm:p-10 lg:mt-16">
            <h2 className="text-2xl font-semibold">No products are listed yet.</h2>
            <p className="mt-3 max-w-xl leading-relaxed text-slate">
              Products appear here with their status, features and a way to request a demo as soon as they are
              ready to share. To ask what we are working on, get in touch.
            </p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Button to="/#contact">Contact us</Button>
              <Button to="/work" variant="secondary">
                View our work
              </Button>
            </div>
          </div>
        ) : (
          <div className="mt-12 space-y-14 lg:mt-16">
            {categories.map((category) => (
              <div key={category}>
                {categories.length > 1 && <h2 className="mb-6 text-2xl font-semibold">{category}</h2>}
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
                  {products
                    .filter((product) => product.category === category)
                    .map((product, index) => (
                      <ProductCard key={product.id} product={product} index={index % 3} />
                    ))}
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="mt-16 flex flex-col items-start gap-5 border-t border-obsidian/15 pt-10 sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-xl font-display text-2xl font-medium leading-snug">Need something built around your business?</p>
          <Button to="/#contact">Start a project</Button>
        </div>
      </Container>
    </section>
  )
}
