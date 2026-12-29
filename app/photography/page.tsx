import { PhotoLink } from "./site-link"
import { photoSources, trips } from "./trips"
import s from "./photography.module.css"

export default function PhotographyPage() {
  return (
    <>
      <h1 className={s.listHeading}>Photography</h1>
      <div className={s.list}>
        {trips.map((trip) => (
          <article key={trip.slug}>
            <PhotoLink href={`/photography/${trip.slug}`} className={s.card}>
              <div className={s.cardImage}>
                {trip.cover && (
                  <img
                    {...photoSources(trip.slug, trip.cover)}
                    sizes="(max-width: 640px) 90vw, (max-width: 1024px) 40vw, 20vw"
                    style={{ scale: trip.coverZoom }}
                    alt=""
                  />
                )}
              </div>
              <h2 className={s.cardTitle}>{trip.title}</h2>
            </PhotoLink>
            <div className={s.meta}>{trip.categories.join(", ")} · {trip.date}</div>
          </article>
        ))}
      </div>
    </>
  )
}
