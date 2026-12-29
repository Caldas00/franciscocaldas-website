import photosJson from "./photos.json"
import tripsJson from "./trips.json"

export type Photo = { name: string; width: number; height: number }

// A heading and/or paragraph shown just before the photo called `before`
export type TextBlock = { before: string; heading?: string; body?: string }

export type Trip = {
  slug: string
  title: string
  categories: string[]
  date: string
  intro: string
  cover?: Photo
  text: TextBlock[]
  photos: Photo[]
}

// trips.json holds the text (edited by hand, in display order);
// photos.json is written by scripts/photos.mjs. Photos named in a trip's "hide" stay off the site.
const photosBySlug = photosJson as Record<string, Photo[]>

export const trips: Trip[] = tripsJson.map(({ folder, cover, hide, ...trip }) => {
  const photos = (photosBySlug[trip.slug] ?? []).filter((p) => !hide?.includes(p.name))
  return {
    ...trip,
    photos,
    cover:
      photos.find((p) => p.name === cover) ?? photos.find((p) => p.width > p.height) ?? photos[0],
  }
})

// Widths must match WIDTHS in scripts/photos.mjs
const WIDTHS = [1000, 2000]

export function photoSources(slug: string, photo: Photo) {
  const url = (w: number) => `/photography/img/${slug}/${photo.name}-${w}.jpg`
  return {
    src: url(WIDTHS[WIDTHS.length - 1]),
    srcSet: WIDTHS.map((w) => `${url(w)} ${w}w`).join(", "),
  }
}
