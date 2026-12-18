import { SITE_URL } from '../data/business.js'

function setTag(selector, attrs, content) {
  let tag = document.head.querySelector(selector)
  if (!tag) {
    tag = document.createElement(attrs.tag)
    Object.entries(attrs.set).forEach(([key, value]) => tag.setAttribute(key, value))
    document.head.appendChild(tag)
  }
  tag.setAttribute(attrs.valueAttr, content)
}

const setName = (name, content) =>
  setTag(`meta[name="${name}"]`, { tag: 'meta', set: { name }, valueAttr: 'content' }, content)
const setProperty = (property, content) =>
  setTag(`meta[property="${property}"]`, { tag: 'meta', set: { property }, valueAttr: 'content' }, content)

// Applies the title, description, canonical URL and social tags for the current page.
export function applyPageMeta({ title, description, path = '/', noindex = false }) {
  document.title = title
  setName('description', description)
  setName('robots', noindex ? 'noindex, follow' : 'index, follow')

  const url = `${SITE_URL}${path}`
  const canonical = document.head.querySelector('link[rel="canonical"]')
  if (noindex) {
    canonical?.remove()
  } else {
    setTag('link[rel="canonical"]', { tag: 'link', set: { rel: 'canonical' }, valueAttr: 'href' }, url)
  }

  setProperty('og:title', title)
  setProperty('og:description', description)
  setProperty('og:url', url)
  setName('twitter:title', title)
  setName('twitter:description', description)
}
