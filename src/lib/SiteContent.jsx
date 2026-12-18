import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { contentConfigured, fetchProjects, fetchServices, fetchSettings, mapSettings } from './content.js'
import { projects as staticProjects } from '../data/projects.js'
import { services as staticServices } from '../data/services.js'
import { business as staticBusiness } from '../data/business.js'
import { socialLinks as staticSocial } from '../data/navigation.js'

// Projects, services and company details. The built-in data is shown immediately and replaced by what
// is stored in the database as soon as it loads, so the page is never empty. If the database cannot be
// reached, the built-in data simply stays.
const initial = {
  projects: staticProjects,
  services: staticServices,
  business: staticBusiness,
  socialLinks: staticSocial,
  footerOverview: '',
  homeMeta: { title: '', description: '' },
  status: contentConfigured ? 'loading' : 'ready',
}
const SiteContentContext = createContext(initial)

export function SiteContentProvider({ children }) {
  const [state, setState] = useState(initial)
  useEffect(() => {
    if (!contentConfigured) return undefined
    let active = true
    Promise.allSettled([fetchProjects(), fetchServices(), fetchSettings()]).then(([projects, services, settings]) => {
      if (!active) return
      setState((current) => ({
        ...current,
        ...(projects.status === 'fulfilled' ? { projects: projects.value } : {}),
        ...(services.status === 'fulfilled' ? { services: services.value } : {}),
        ...(settings.status === 'fulfilled' && settings.value ? mapSettings(settings.value, staticBusiness) : {}),
        status: 'ready',
      }))
    })
    return () => {
      active = false
    }
  }, [])
  return <SiteContentContext.Provider value={state}>{children}</SiteContentContext.Provider>
}

export function useSiteContent() {
  const state = useContext(SiteContentContext)
  return useMemo(
    () => ({
      ...state,
      featuredProjects: state.projects.filter((p) => p.featured),
      getProject: (id) => state.projects.find((p) => p.id === id),
    }),
    [state],
  )
}
