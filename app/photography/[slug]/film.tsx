"use client"

import { useLayoutEffect, useRef, type CSSProperties } from "react"
import s from "../photography.module.css"

type Frame = { number: number; src: string; srcSet: string; width: number; height: number; alt: string }

// How wide the frame in the middle is (see .film in the CSS), so that only it uses the big file
const FULL_SIZE = "(orientation: portrait) 90vw, min(122vh, 72vw)"

const ease = (t: number) => t * t * (3 - 2 * t)

/**
 * A trip as one roll of film on a light table: scrolling moves a strip of small frames and the one in
 * the middle grows to full size. The arrow keys, a sideways swipe or a click on a frame move it as well.
 */
export function Film({ frames }: { frames: Frame[] }) {
  const line = useRef<HTMLDivElement>(null) // stays halfway down the window
  const strip = useRef<HTMLDivElement>(null)
  const stops = useRef<HTMLDivElement>(null) // the page rests on one of these, with its photo in the middle

  // Not useEffect: its cleanup comes too late, after the next page has already scrolled to its top
  useLayoutEffect(() => {
    const links = Array.from(strip.current!.children) as HTMLElement[]
    const last = links.length - 1
    let at = -1 // where the page is: 0 is the first photo, 1.5 is halfway from the second to the third
    let goal: number | undefined
    let swiped = 0 // px of the current swipe, and the photos it has moved
    let passed = 0
    let touch: number[] | undefined // where the finger went down
    let advancing = false // the current clicks started on the photo in the middle
    let timer = 0

    // What the strip has to move, from where the CSS puts it, to have this photo in the middle
    const toMiddle = (link?: HTMLElement) => {
      if (!link) return [0, 0]
      const middle = line.current!.getBoundingClientRect()
      const box = link.getBoundingClientRect()
      return [middle.left + middle.width / 2 - box.left - box.width / 2, middle.top - box.top - box.height / 2]
    }

    const draw = () => {
      const { top, height } = stops.current!.getBoundingClientRect()
      at = top > 0 ? -top / (top + window.scrollY) : (-top / height) * links.length
      const shown = Math.min(last, Math.max(-1, at))
      const i = Math.floor(shown)
      const t = ease(shown - i)
      links.forEach((link, j) => link.style.setProperty("--grow", `${j === i ? 1 - t : j === i + 1 ? t : 0}`))
      strip.current!.style.translate = "none"
      const from = toMiddle(links[i])
      const to = toMiddle(links[Math.min(last, i + 1)])
      strip.current!.style.translate = from.map((x, axis) => `${x + (to[axis] - x) * t}px`).join(" ")
    }

    // Once everything stops, get the photos nearby ready
    const settle = () => {
      goal = undefined
      swiped = passed = 0
      links.forEach((link, j) => {
        const img = link.querySelector("img")!
        if (Math.abs(j - at) < 12) img.loading = "eager"
        if (Math.abs(j - at) < 1.5) img.sizes = FULL_SIZE
      })
    }
    const wait = () => {
      clearTimeout(timer)
      timer = window.setTimeout(settle, 150)
    }
    const scrolled = () => {
      draw()
      wait()
    }

    // Before the first photo is the top of the page, and after the last one its end
    const go = (to: number) => {
      goal = Math.min(last + 1, Math.max(-1, to))
      const stop = stops.current!.children[goal]
      const top = stop ? stop.getBoundingClientRect().top + window.scrollY : goal < 0 ? 0 : document.body.scrollHeight
      const still = matchMedia("(prefers-reduced-motion: reduce)").matches
      window.scrollTo({ top, behavior: still ? "auto" : "smooth" })
    }
    const move = (by: number) => go((goal ?? (at > last + 0.1 ? last + 1 : Math.round(at))) + by)

    const wheel = (e: WheelEvent) => {
      // The browser scrolls the page, except for a sideways swipe, which would take it back a page, and
      // the clicks of a mouse wheel, as a single one is too short to get to the next photo (a trackpad
      // always has a wheelDelta of three times its delta, and is not cancelable once it scrolls)
      const { wheelDeltaY = 0 } = e as WheelEvent & { wheelDeltaY?: number }
      const sideways = Math.abs(e.deltaX) > Math.abs(e.deltaY)
      const clicks = e.cancelable && wheelDeltaY % 120 === 0 && wheelDeltaY !== -3 * e.deltaY
      if (e.ctrlKey || !(sideways || clicks)) return
      if (e.cancelable) e.preventDefault()
      swiped += sideways ? e.deltaX : e.deltaY
      const photos = Math.trunc(swiped / 400 + Math.sign(swiped) * 0.9) // one at once, then one every 400 px
      if (photos !== passed) move(photos - passed)
      passed = photos
      wait()
    }

    const touchStart = ({ touches }: TouchEvent) => {
      touch = touches.length > 1 ? undefined : [touches[0].clientX, touches[0].clientY]
    }
    const touchEnd = (e: TouchEvent) => {
      const zoomed = (window.visualViewport?.scale ?? 1) > 1
      if (!touch || zoomed) return
      const x = touch[0] - e.changedTouches[0].clientX
      const y = touch[1] - e.changedTouches[0].clientY
      if (Math.abs(x) > 50 && Math.abs(x) > Math.abs(y)) move(Math.sign(x))
    }

    const key = (e: KeyboardEvent) => {
      const by = { ArrowRight: 1, ArrowLeft: -1 }[e.key]
      if (!by || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return
      e.preventDefault()
      move(by)
    }

    const click = (e: MouseEvent) => {
      const index = links.indexOf((e.target as Element).closest("a")!)
      const first = e.detail < 2 // the strip moves, so the next quick clicks may be on another photo or on none
      if (first) advancing = index >= 0 && index === Math.round(at)
      if (e.metaKey || e.ctrlKey || e.shiftKey || !(advancing || index >= 0)) return
      e.preventDefault()
      if (advancing) move(1)
      else if (first) go(index)
    }

    const focus = (e: FocusEvent) => {
      const link = e.target as HTMLElement
      if (link.matches(":focus-visible")) go(links.indexOf(link))
    }

    const listeners = new AbortController()
    const { signal } = listeners
    window.addEventListener("scroll", scrolled, { signal, passive: true })
    window.addEventListener("resize", scrolled, { signal })
    window.addEventListener("wheel", wheel, { signal, passive: false })
    window.addEventListener("touchstart", touchStart, { signal, passive: true })
    window.addEventListener("touchend", touchEnd, { signal })
    window.addEventListener("keydown", key, { signal })
    window.addEventListener("click", click, { signal })
    strip.current!.addEventListener("focusin", focus, { signal })

    draw()
    settle()
    return () => {
      listeners.abort()
      clearTimeout(timer)
    }
  }, [])

  return (
    <div className={s.film}>
      <div ref={line} className={s.line}>
        <div ref={strip} className={s.strip}>
          {frames.map(({ number, src, srcSet, width, height, alt }, i) => (
            <a key={src} href={src} className={s.frame} style={{ "--ratio": width / height } as CSSProperties}>
              <img
                src={src}
                srcSet={srcSet}
                sizes="200px"
                width={width}
                height={height}
                alt={alt}
                loading={i < 12 ? "eager" : "lazy"}
                decoding="async"
                draggable={false}
              />
              <span aria-hidden="true">{number}</span>
            </a>
          ))}
        </div>
      </div>
      <div ref={stops}>
        {frames.map(({ src }) => (
          <div key={src} className={s.stop} />
        ))}
      </div>
    </div>
  )
}
