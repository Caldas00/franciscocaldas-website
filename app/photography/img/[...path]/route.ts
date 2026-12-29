import { get } from "@vercel/blob"
import { trips } from "../../trips"

// The Blob store is private, so photos are streamed through this route.
// Everything under photography/ is meant to be seen by anyone with the page,
// so responses are publicly cacheable: the CDN then answers repeat views without
// running this function or reading from Blob again.
const CACHE = "public, max-age=86400, s-maxage=31536000"

// Only photos shown on a page are served, so one taken off a trip stops working by direct link too
const shown = new Set(trips.flatMap((t) => t.photos.map((p) => `${t.slug}/${p.name}`)))

export async function GET(_req: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const file = (await params).path.join("/")
  if (!shown.has(file.replace(/-\d+\.jpg$/, ""))) return new Response("Not found", { status: 404 })

  // While developing, use the copies the script left in .photos/ instead of spending Blob quota
  if (process.env.NODE_ENV === "development") {
    const { readFile } = await import("node:fs/promises")
    const local = await readFile(`${process.cwd()}/.photos/${file}`).catch(() => null)
    if (local) return new Response(new Uint8Array(local), { headers: { "Content-Type": "image/jpeg" } })
  }

  const result = await get(`photography/${file}`, { access: "private" })
  if (result?.statusCode !== 200) return new Response("Not found", { status: 404 })

  return new Response(result.stream, {
    headers: {
      "Content-Type": result.blob.contentType,
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": CACHE,
      ETag: result.blob.etag,
    },
  })
}
