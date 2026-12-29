"use client"

import { useEffect, useRef, useState, type MouseEvent, type ReactNode, type TouchEvent } from "react"
import { ChevronLeft, ChevronRight, X } from "lucide-react"
import s from "../photography.module.css"

/**
 * Shows the linked photos inside it full screen when clicked. The arrow keys, the side buttons
 * or a swipe go through them in page order; Esc or a click anywhere else closes.
 */
export function Lightbox({ children }: { children: ReactNode }) {
  const page = useRef<HTMLDivElement>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const swipeStart = useRef(0)
  const [photo, setPhoto] = useState<HTMLImageElement | null>(null)

  const neighbour = (from: HTMLImageElement, by: number) => {
    const all = Array.from(page.current!.querySelectorAll("img"))
    return all[(all.indexOf(from) + by + all.length) % all.length]
  }
  const move = (by: number) => setPhoto((current) => current && neighbour(current, by))

  const open = (e: MouseEvent) => {
    const clicked = (e.target as Element).closest("a")?.querySelector("img")
    if (!clicked || e.metaKey || e.ctrlKey || e.shiftKey) return
    e.preventDefault()
    setPhoto(clicked)
    dialog.current?.showModal()
  }

  // Go on from the last photo seen, not from the one that was clicked
  const closed = () => {
    const box = photo?.getBoundingClientRect()
    if (box && (box.bottom < 0 || box.top > window.innerHeight)) {
      photo?.scrollIntoView({ block: "center" })
    }
    photo?.closest("a")?.focus({ preventScroll: true })
    setPhoto(null)
  }

  const swipe = (e: TouchEvent) => {
    const distance = swipeStart.current - e.changedTouches[0].clientX
    const zoomed = (window.visualViewport?.scale ?? 1) > 1
    if (!zoomed && Math.abs(distance) > 50) move(Math.sign(distance))
  }

  // Load the photos on both sides ahead of time
  useEffect(() => {
    if (!photo) return
    for (const next of [neighbour(photo, 1), neighbour(photo, -1)]) {
      Object.assign(new Image(), { sizes: "100vw", srcset: next.srcset })
    }
  }, [photo])

  return (
    <>
      <div ref={page} className={s.rows} onClick={open}>
        {children}
      </div>
      <dialog
        ref={dialog}
        aria-label="Photo"
        className={s.lightbox}
        onClick={() => dialog.current?.close()}
        onClose={closed}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") move(1)
          if (e.key === "ArrowLeft") move(-1)
        }}
        onTouchStart={(e) => (swipeStart.current = e.touches[0].clientX)}
        onTouchEnd={swipe}
      >
        <button type="button" aria-label="Close" className={s.close}>
          <X />
        </button>
        <button
          type="button"
          aria-label="Previous photo"
          className={s.previous}
          onClick={(e) => {
            e.stopPropagation()
            move(-1)
          }}
        >
          <ChevronLeft />
        </button>
        <button
          type="button"
          aria-label="Next photo"
          className={s.following}
          onClick={(e) => {
            e.stopPropagation()
            move(1)
          }}
        >
          <ChevronRight />
        </button>
        {photo && <img src={photo.src} srcSet={photo.srcset} sizes="100vw" alt={photo.alt} />}
      </dialog>
    </>
  )
}
