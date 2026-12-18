import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus } from 'lucide-react'
import HashLink from './HashLink.jsx'

// Accessible accordion. Each question is a real <button> inside a heading, so Enter and Space work
// natively. Up/Down arrows, Home and End move between questions. Several can be open at once.
// Collapsed answers are `inert`, so keyboard and screen-reader users cannot reach hidden content.
export default function Accordion({ items, idPrefix }) {
  const [open, setOpen] = useState(() => new Set())
  const buttons = useRef([])

  const toggle = (key) =>
    setOpen((current) => {
      const next = new Set(current)
      if (next.has(key)) next.delete(key)
      else next.add(key)
      return next
    })

  const onKeyDown = (event, index) => {
    const last = items.length - 1
    const target = { ArrowDown: Math.min(index + 1, last), ArrowUp: Math.max(index - 1, 0), Home: 0, End: last }[event.key]
    if (target === undefined) return
    event.preventDefault()
    buttons.current[target]?.focus()
  }

  return (
    <div className="divide-y divide-obsidian/10 border-y border-obsidian/15">
      {items.map((item, index) => {
        const key = `${idPrefix}-${index}`
        const isOpen = open.has(key)
        const LinkTag = item.link?.to.startsWith('/#') ? HashLink : Link
        return (
          <div key={key}>
            <h3>
              <button
                ref={(el) => {
                  buttons.current[index] = el
                }}
                type="button"
                id={`${key}-button`}
                aria-expanded={isOpen}
                aria-controls={`${key}-panel`}
                onClick={() => toggle(key)}
                onKeyDown={(event) => onKeyDown(event, index)}
                className="flex min-h-14 w-full items-center justify-between gap-6 py-4 text-left font-display text-lg font-medium leading-snug transition-colors duration-200 hover:text-electric"
              >
                <span>{item.question}</span>
                <Plus
                  aria-hidden="true"
                  className={`h-5 w-5 shrink-0 text-electric transition-transform duration-300 ${isOpen ? 'rotate-45' : ''}`}
                />
              </button>
            </h3>
            <div
              id={`${key}-panel`}
              inert={!isOpen}
              className={`grid transition-[grid-template-rows] duration-300 ease-out ${isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}
            >
              <div className="overflow-hidden">
                <div className="max-w-2xl space-y-3 pb-6 leading-relaxed text-slate">
                  {item.answer.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                  {item.link && (
                    <LinkTag
                      to={item.link.to}
                      className="inline-flex min-h-11 items-center font-medium text-electric underline decoration-electric/30 underline-offset-4 hover:text-electric-hover"
                    >
                      {item.link.label}
                    </LinkTag>
                  )}
                </div>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
