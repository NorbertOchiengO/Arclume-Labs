import { useEffect, useState } from 'react'
import { contentConfigured, fetchFaqs } from './content.js'
import { publishedFaqs } from '../data/faqs.js'

export function useFaqs() {
  const [state, setState] = useState(contentConfigured ? { faqs: [], status: 'loading' } : { faqs: publishedFaqs(), status: 'ready' })
  useEffect(() => {
    if (!contentConfigured) return undefined
    let active = true
    fetchFaqs()
      .then((faqs) => active && setState({ faqs, status: 'ready' }))
      .catch(() => active && setState({ faqs: publishedFaqs(), status: 'ready' }))
    return () => {
      active = false
    }
  }, [])
  return state
}
