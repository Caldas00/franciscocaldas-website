import layoutsJson from "./layouts.json"
import photosJson from "./photos.json"
import tripsJson from "./trips.json"

export type Photo = { name: string; width: number; height: number }

// Columns side by side, each with one photo or a few stacked
export type Row = Photo[][]

// A heading and/or paragraph shown just before the photo called `before`
export type TextBlock = { before: string; heading?: string; body?: string }

export type Trip = {
  slug: string
  title: string
  categories: string[]
  date: string
  intro: string
  cover?: Photo
  coverZoom?: number // hides the border of film scans
  film?: boolean // shows the scans of one roll as a strip of film
  text: TextBlock[]
  photos: Photo[]
  rows?: Row[]
}

// trips.json holds the text (edited by hand, in display order);
// photos.json is written by scripts/photos.mjs. Photos named in a trip's "hide" stay off the site.
const photosBySlug = photosJson as Record<string, Photo[]>

// layouts.json arranges the photos of a trip; trips that aren't in it show one photo after another.
// Each line is a row, left to right: a photo name, or a list of names stacked in the same column.
const layouts = layoutsJson as Record<string, (string | string[])[][]>

function arrange(slug: string, photos: Photo[]): Row[] | undefined {
  if (!layouts[slug]) return undefined
  const left = new Map(photos.map((p) => [p.name, p]))
  const take = (name: string) => {
    const photo = left.get(name)
    left.delete(name)
    return photo ?? []
  }
  const rows = layouts[slug]
    .map((row) => row.map((column) => [column].flat().flatMap(take)).filter((c) => c.length))
    .filter((row) => row.length)
  // Photos the layout doesn't mention go at the end, so none goes missing
  return [...rows, ...Array.from(left.values(), (p) => [[p]])]
}

export const trips: Trip[] = tripsJson.map(({ folder, cover, hide, ...trip }) => {
  const photos = (photosBySlug[trip.slug] ?? []).filter((p) => !hide?.includes(p.name))
  return {
    ...trip,
    photos,
    rows: arrange(trip.slug, photos),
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
