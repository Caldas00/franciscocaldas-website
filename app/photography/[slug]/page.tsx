import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { Fragment } from "react"
import { PhotoLink } from "../site-link"
import { photoSources, trips } from "../trips"
import s from "../photography.module.css"

type Props = { params: Promise<{ slug: string }> }

export const dynamicParams = false

export function generateStaticParams() {
  return trips.map(({ slug }) => ({ slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  return { title: `${trips.find((t) => t.slug === slug)?.title ?? "Photography"} - Francisco Caldas` }
}

export default async function TripPage({ params }: Props) {
  const { slug } = await params
  const index = trips.findIndex((t) => t.slug === slug)
  if (index === -1) notFound()

  const trip = trips[index]
  const prev = trips[index - 1]
  const next = trips[index + 1]

  return (
    <article className={s.article}>
      <div className={`${s.meta} ${s.articleMeta}`}>
        {trip.categories.join(", ")} · {trip.date}
      </div>
      <h1 className={s.title}>{trip.title}</h1>

      {trip.intro && <p className={s.text}>{trip.intro}</p>}

      {trip.photos.map((photo, i) => (
        <Fragment key={photo.name}>
          {trip.text
            .filter((t) => t.before === photo.name)
            .map((t, j) => (
              <div key={j} className={s.text}>
                {t.heading && <h2>{t.heading}</h2>}
                {t.body && <p>{t.body}</p>}
              </div>
            ))}
          <img
            {...photoSources(slug, photo)}
            sizes="(min-width: 1500px) 1350px, 90vw"
            width={photo.width}
            height={photo.height}
            alt={`${trip.title}, photo ${i + 1}`}
            loading={i === 0 ? "eager" : "lazy"}
            decoding="async"
            className={s.photo}
          />
        </Fragment>
      ))}

      <nav className={s.pagination}>
        {prev && (
          <PhotoLink href={`/photography/${prev.slug}`}>
            <span>Previous</span>
            {prev.title}
          </PhotoLink>
        )}
        {next && (
          <PhotoLink href={`/photography/${next.slug}`} className={s.next}>
            <span>Next</span>
            {next.title}
          </PhotoLink>
        )}
      </nav>
    </article>
  )
}
