import { Suspense, lazy, useEffect } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import { MotionConfig } from 'motion/react'
import Navbar from './components/layout/Navbar.jsx'
import Footer from './components/layout/Footer.jsx'
import Home from './pages/Home.jsx'
import Work from './pages/Work.jsx'
import ProjectDetail from './pages/ProjectDetail.jsx'
import Products from './pages/Products.jsx'
import ProductDetail from './pages/ProductDetail.jsx'
import Faq from './pages/Faq.jsx'
import Privacy from './pages/Privacy.jsx'
import Terms from './pages/Terms.jsx'
import Cookies from './pages/Cookies.jsx'
import NotFound from './pages/NotFound.jsx'
import { ProductsProvider } from './lib/ProductsContext.jsx'
import { SiteContentProvider, useSiteContent } from './lib/SiteContent.jsx'
import WhatsAppButton from './components/ui/WhatsAppButton.jsx'
import { applyPageMeta } from './lib/pageMeta.js'

// The admin dashboard is loaded only when /admin is opened, so visitors never download it.
const AdminRoute = lazy(() => import('./admin/AdminRoute.jsx'))

// Unique title and description for every route. Unknown routes fall back to the 404 entry.
const PAGE_META = {
  '/': {
    title: 'ARCLUME LABS | Where Ideas Become Infrastructure',
    description:
      'ARCLUME LABS builds digital products, business systems, IT infrastructure, and creative experiences that help ideas move forward.',
  },
  '/work': {
    title: 'Selected Work | ARCLUME LABS',
    description:
      'Websites and digital concepts by ARCLUME LABS across logistics, healthcare, nonprofit, hospitality, aviation and pharmacy, each linked to its live site.',
  },
  '/products': {
    title: 'Products | ARCLUME LABS',
    description:
      'Software products developed by ARCLUME LABS, with the status of each. Client projects and concept demonstrations are listed separately under Work.',
  },
  '/faq': {
    title: 'Frequently Asked Questions | ARCLUME LABS',
    description:
      'Answers to common questions about working with ARCLUME LABS: websites and software, products and systems, pricing, delivery and support.',
  },
  '/privacy': {
    title: 'Privacy Policy | ARCLUME LABS',
    description:
      'What personal information the ARCLUME LABS website collects, why, and how to contact us about it.',
  },
  '/terms': {
    title: 'Terms & Conditions | ARCLUME LABS',
    description: 'The terms that apply when you use the ARCLUME LABS website.',
  },
  '/cookies': {
    title: 'Cookies Policy | ARCLUME LABS',
    description: 'The ARCLUME LABS website does not use cookies or tracking. This page explains what that means.',
  },
  notFound: {
    title: 'Page not found | ARCLUME LABS',
    description: 'The page you were looking for could not be found on the ARCLUME LABS website.',
  },
}

// Handles document title, meta tags, scroll position and /#section links on navigation.
function RouteEffects() {
  const { homeMeta } = useSiteContent()
  const { pathname, hash, search } = useLocation()

  useEffect(() => {
    // Product pages set their own metadata from the product they show.
    if (pathname.startsWith('/products/') || pathname.startsWith('/work/') || pathname.startsWith('/admin')) return
    const known = Object.prototype.hasOwnProperty.call(PAGE_META, pathname)
    const meta = known ? PAGE_META[pathname] : PAGE_META.notFound
    const override = pathname === '/' ? homeMeta : {}
    applyPageMeta({
      ...meta,
      title: override.title || meta.title,
      description: override.description || meta.description,
      path: pathname,
      noindex: !known,
    })
  }, [pathname, homeMeta])

  useEffect(() => {
    if (hash) {
      const el = document.getElementById(decodeURIComponent(hash.slice(1)))
      if (el) {
        el.scrollIntoView()
        el.focus({ preventScroll: true })
        return
      }
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
  }, [pathname, hash, search])

  return null
}

export default function App() {
  const { pathname } = useLocation()
  if (pathname === '/admin' || pathname.startsWith('/admin/')) {
    return (
      <MotionConfig reducedMotion="user">
        <RouteEffects />
        <Suspense fallback={<p role="status" className="p-8 text-slate">Loading…</p>}>
          <AdminRoute />
        </Suspense>
      </MotionConfig>
    )
  }
  return (
    // "user" honours the visitor's prefers-reduced-motion setting for transform animations.
    <ProductsProvider>
    <SiteContentProvider>
    <MotionConfig reducedMotion="user">
      <RouteEffects />
      <div className="flex min-h-screen flex-col">
        <Navbar />
        <main id="main" tabIndex={-1} className="flex-1 outline-none">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/work" element={<Work />} />
            <Route path="/work/:slug" element={<ProjectDetail />} />
            <Route path="/products" element={<Products />} />
            <Route path="/products/:slug" element={<ProductDetail />} />
            <Route path="/faq" element={<Faq />} />
            <Route path="/privacy" element={<Privacy />} />
            <Route path="/terms" element={<Terms />} />
            <Route path="/cookies" element={<Cookies />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>
        <Footer />
      </div>
      <WhatsAppButton />
    </MotionConfig>
    </SiteContentProvider>
    </ProductsProvider>
  )
}
