// Single source of truth for navigation, footer links and social links.

// `section: true` marks links that point at a section of the home page (highlighted while scrolling).
export const navLinks = [
  { id: 'home', label: 'Home', to: '/' },
  { id: 'work', label: 'Work', to: '/#work', section: true },
  { id: 'products', label: 'Products', to: '/products' },
  { id: 'services', label: 'Services', to: '/#services', section: true },
  { id: 'process', label: 'Process', to: '/#process', section: true },
  { id: 'about', label: 'About', to: '/#about', section: true },
  { id: 'contact', label: 'Contact', to: '/#contact', section: true },
]

export const primaryAction = { label: 'Start a project', to: '/#contact' }

// Footer-only help link.
export const helpLinks = [{ label: 'FAQ', to: '/faq' }]

// Footer-only links to the policy pages.
export const legalLinks = [
  { label: 'Privacy Policy', to: '/privacy' },
  { label: 'Terms & Conditions', to: '/terms' },
  { label: 'Cookies Policy', to: '/cookies' },
]

// Section ids on the home page, in page order (used for the active-link highlight).
export const sectionIds = navLinks.filter((link) => link.section).map((link) => link.id)

// Add real profiles only when they exist. Nothing is rendered while this list is empty.
// Example: { label: 'GitHub', href: 'https://github.com/your-handle' }
export const socialLinks = []
