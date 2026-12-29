import { Fragment, type CSSProperties } from "react"
import { photoSources, type Photo, type Row, type Trip } from "../trips"
import { Lightbox } from "./lightbox"
import { SectionScroll } from "./section-scroll"
import s from "../photography.module.css"

const GAP = 14 // px between the photos of a row
const PAGE_WIDTH = "min(90vw, 1500px - 10vw)" // what .page leaves for its content
const ROW_HEIGHT = "max(420px, 100vh - 80px)" // the most a row can take, so it is always seen whole

const round = (n: number) => +n.toFixed(4)

/** Makes the columns of a row equally tall, so photos of any shape line up without being cropped */
function fit(row: Row) {
  const columns = row.map((photos) => ({
    ratio: photos.reduce((sum, p) => sum + p.height / p.width, 0),
    gaps: (photos.length - 1) * GAP,
  }))
  const share = columns.reduce((sum, c) => sum + 1 / c.ratio, 0)
  const extra = columns.reduce((sum, c) => sum + c.gaps / c.ratio, 0) - (row.length - 1) * GAP
  // row height = (row width + extra) / share; column width = (row height - gaps) / ratio
  return {
    maxWidth: `calc(${ROW_HEIGHT} * ${round(share)} - ${round(extra)}px)`,
    columns: columns.map(({ ratio, gaps }) => {
      const part = 1 / share / ratio
      return {
        width: `calc(${round(part * 100)}% + ${round((extra / share - gaps) / ratio)}px)`,
        sizes: `(max-width: 640px) 90vw, min(${PAGE_WIDTH} * ${round(part)}, (${ROW_HEIGHT} - ${gaps}px) / ${round(ratio)})`,
      }
    }),
  }
}

/** The headings and paragraphs of a trip that come right before any of these photos */
const textBefore = (trip: Trip, photos: Photo[]) =>
  trip.text.filter((t) => photos.some((p) => p.name === t.before))

const anchor = (heading: string) => heading.toLowerCase().replace(/[\s,]+/g, "-")

export function TextBefore({ trip, photos }: { trip: Trip; photos: Photo[] }) {
  return (
    <>
      {textBefore(trip, photos).map((t, i) => (
        <div key={i} className={s.text}>
          {t.heading && <h2 id={anchor(t.heading)}>{t.heading}</h2>}
          {t.body && <p>{t.body}</p>}
        </div>
      ))}
    </>
  )
}

export function PhotoRows({ trip, rows }: { trip: Trip; rows: Row[] }) {
  const order = rows.flat(2)
  const sections = rows
    .flatMap((row) => textBefore(trip, row.flat()))
    .flatMap(({ heading }) => (heading ? [{ id: anchor(heading), name: heading }] : []))
  return (
    <>
      {sections.length > 1 && <SectionScroll sections={sections} />}
      <Lightbox>
        {rows.map((row, r) => {
          const { maxWidth, columns } = fit(row)
          return (
            <Fragment key={row[0][0].name}>
              <TextBefore trip={trip} photos={row.flat()} />
              <div className={s.row} style={{ gap: GAP, "--max-width": maxWidth } as CSSProperties}>
                {row.map((column, c) => (
                  <div key={c} className={s.column} style={{ "--width": columns[c].width } as CSSProperties}>
                    {column.map((photo) => {
                      const sources = photoSources(trip.slug, photo)
                      return (
                        <a key={photo.name} href={sources.src}>
                          <img
                            {...sources}
                            sizes={columns[c].sizes}
                            width={photo.width}
                            height={photo.height}
                            alt={`${trip.title}, photo ${order.indexOf(photo) + 1}`}
                            loading={r === 0 ? "eager" : "lazy"}
                            decoding="async"
                          />
                        </a>
                      )
                    })}
                  </div>
                ))}
              </div>
            </Fragment>
          )
        })}
      </Lightbox>
    </>
  )
}
