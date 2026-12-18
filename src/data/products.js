// ARCLUME LABS-owned software products. Client websites and concept demonstrations belong in
// projects.js (the Work page), not here.
//
// The catalogue is intentionally empty: no product is listed until real details exist. To add one,
// copy the template below into the array. Every field except id, name, status, category and
// overview is optional, and a section on the product page only appears when its field is filled in.
// Only add facts that are true. Do not add pricing, screenshots or features that are not confirmed.
//
//   {
//     id: 'product-slug',              // used in the URL: /products/product-slug
//     name: 'Product name',
//     category: 'Business systems',    // products are grouped by category on /products
//     status: 'In Development',        // 'Available' | 'In Development' | 'Coming Soon'
//     tagline: 'One line describing the product.',
//     overview: 'Two or three sentences describing what it is.',
//     problem: 'The problem it solves.',
//     audience: ['Who it is for'],
//     industries: ['Industries it suits'],
//     features: ['Feature one', 'Feature two'],
//     technical: [{ label: 'Hosting', value: 'Cloud' }],
//     pricing: 'Pricing text, only when confirmed.',
//     image: '/products/product-slug.jpg',       // card and header image (optional)
//     screenshots: [{ src: '/products/product-slug-1.jpg', alt: 'Describe what the screenshot shows' }],
//     related: ['other-product-slug'],
//     published: true,                 // false hides it everywhere, including the sitemap
//   }

export const PRODUCT_STATUSES = ['Available', 'In Development', 'Coming Soon']

export const products = []

export const publishedProducts = () => products.filter((product) => product.published !== false)

export const getProduct = (id) => publishedProducts().find((product) => product.id === id)
