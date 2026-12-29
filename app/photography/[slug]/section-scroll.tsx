"use client"

import { useEffect, useState, type CSSProperties } from "react"
import s from "../photography.module.css"

export type Section = { id: string; name: string }

// px from the top of the window where a section starts to count; a little below where a click leaves it
const START = 60

/** Small scroll bar at the side: a dot for each section, named on hover, and a ball that follows the page */
export function SectionScroll({ sections }: { sections: Section[] }) {
  const [at, setAt] = useState(0) // 1.5 is halfway from the second section to the third

  useEffect(() => {
    const follow = () => {
      const tops = sections.map(({ id }) => document.getElementById(id)!.getBoundingClientRect().top - START)
      const i = Math.max(0, tops.filter((top) => top <= 0).length - 1)
      const read = i + 1 < tops.length ? tops[i] / (tops[i] - tops[i + 1]) : 0
      setAt(i + Math.max(0, read))
    }
    follow()
    window.addEventListener("scroll", follow, { passive: true })
    window.addEventListener("resize", follow)
    return () => {
      window.removeEventListener("scroll", follow)
      window.removeEventListener("resize", follow)
    }
  }, [sections])

  return (
    <nav
      aria-label="Sections"
      className={s.sections}
      style={{ "--count": sections.length, "--at": at } as CSSProperties}
    >
      {sections.map(({ id, name }, i) => (
        <button
          key={id}
          type="button"
          aria-current={i === Math.floor(at) ? "location" : undefined}
          className={s.section}
          onClick={() => document.getElementById(id)?.scrollIntoView()}
        >
          <span>{name}</span>
        </button>
      ))}
    </nav>
  )
}
