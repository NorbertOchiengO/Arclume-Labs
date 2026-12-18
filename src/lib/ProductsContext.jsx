import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { contentConfigured, fetchProducts } from './content.js'
import { publishedProducts } from '../data/products.js'

const ProductsContext = createContext({ products: [], status: 'ready' })

export function ProductsProvider({ children }) {
  const [state, setState] = useState(contentConfigured ? { products: [], status: 'loading' } : { products: publishedProducts(), status: 'ready' })
  useEffect(() => {
    if (!contentConfigured) return undefined
    let active = true
    fetchProducts()
      .then((products) => active && setState({ products, status: 'ready' }))
      .catch(() => active && setState({ products: publishedProducts(), status: 'ready' }))
    return () => {
      active = false
    }
  }, [])
  return <ProductsContext.Provider value={state}>{children}</ProductsContext.Provider>
}

export function useProducts() {
  const { products, status } = useContext(ProductsContext)
  return useMemo(() => ({ products, status, getProduct: (id) => products.find((p) => p.id === id) }), [products, status])
}
