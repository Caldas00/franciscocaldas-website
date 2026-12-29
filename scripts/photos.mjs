// Prepares the photos for /photography and sends them to Vercel Blob.
//
//   node scripts/photos.mjs             convert only (look at the result with `pnpm dev`)
//   node scripts/photos.mjs --upload    convert, then upload what is not in Blob yet
//   --source <folder>                   read from another folder
//
// The source folder is only ever read. Web copies (without EXIF, so no GPS position) go to
// .photos/<trip>/ in this repo, and app/photography/photos.json lists them for the pages.
// Which source folder belongs to which trip is set in app/photography/trips.json.

import { execFileSync } from "node:child_process"
import fs from "node:fs"
import { createRequire } from "node:module"
import os from "node:os"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { parseArgs } from "node:util"

// sharp ships with Next.js, so it is resolved through next instead of being a direct dependency
const require = createRequire(import.meta.url)
const sharp = createRequire(require.resolve("next/package.json"))("sharp")

const { values: args } = parseArgs({
  options: {
    upload: { type: "boolean", default: false },
    source: {
      type: "string",
      default: path.join(os.homedir(), "Desktop/projs/Fotografia"),
    },
  },
})

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
const OUT = path.join(ROOT, ".photos")
const MANIFEST = path.join(ROOT, "app/photography/photos.json")
const trips = JSON.parse(fs.readFileSync(path.join(ROOT, "app/photography/trips.json"), "utf8"))

const WIDTHS = [1000, 2000] // phones / computers; must match WIDTHS in app/photography/trips.ts
const QUALITY = 80

// Each upload is one "advanced operation". The Hobby plan has 2,000 a month and going over
// locks the store for 30 days, so stop well before that.
const MAX_UPLOADS = 1500

const plain = (name) =>
  name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")

function readOriginal(file) {
  if (!/\.hei[cf]$/i.test(file)) return fs.readFileSync(file)
  // sharp cannot decode iPhone HEIC files; macOS can, into a temporary JPEG
  const tmp = path.join(os.tmpdir(), `photo-${process.pid}.jpg`)
  execFileSync("sips", ["-s", "format", "jpeg", "-s", "formatOptions", "100", file, "--out", tmp], { stdio: "ignore" })
  const data = fs.readFileSync(tmp)
  fs.rmSync(tmp)
  return data
}

// Runs fn over the items, a few at a time
async function pool(items, size, fn) {
  const queue = [...items]
  const worker = async () => {
    for (let item; (item = queue.shift()); ) await fn(item)
  }
  await Promise.all(Array.from({ length: size }, worker))
}

// "2026:02:06 09:58:00" from the EXIF data, or "" (film scans have none). The block also holds
// the date the photo was edited, which is always later, so the earliest one is the capture date.
async function dateTaken(file) {
  const { exif } = await sharp(file).metadata().catch(() => ({}))
  return exif?.toString("latin1").match(/(19|20)\d\d:\d\d:\d\d \d\d:\d\d:\d\d/g)?.sort()[0] ?? ""
}

async function convert() {
  const folders = fs
    .readdirSync(args.source, { withFileTypes: true })
    .filter((e) => e.isDirectory())
    .map((e) => e.name)

  const previous = fs.existsSync(MANIFEST) ? JSON.parse(fs.readFileSync(MANIFEST, "utf8")) : {}
  const manifest = {}
  const problems = []

  for (const trip of trips) {
    const folder = folders.find((f) => plain(f) === plain(trip.folder))
    if (!folder) {
      // keep the photos it had, so a renamed or moved folder doesn't empty the trip's page
      if (previous[trip.slug]) manifest[trip.slug] = previous[trip.slug]
      problems.push(`no folder "${trip.folder}" for ${trip.slug}, left as it was`)
      continue
    }

    const dir = path.join(args.source, folder)
    const outDir = path.join(OUT, trip.slug)
    fs.mkdirSync(outDir, { recursive: true })

    const files = fs.readdirSync(dir).filter((f) => !f.startsWith(".") && /\.(jpe?g|png|webp|tiff?|hei[cf])$/i.test(f))
    files.sort((a, b) => a.localeCompare(b, "en", { numeric: true }))

    const names = new Set()
    const photos = []
    await pool(files, 4, async (file) => {
      const name = plain(path.parse(file).name)
      if (names.has(name)) {
        problems.push(`${folder}/${file} skipped: another photo has the same name`)
        return
      }
      names.add(name)
      const outputs = WIDTHS.map((w) => path.join(outDir, `${name}-${w}.jpg`))
      try {
        if (!outputs.every((o) => fs.existsSync(o))) {
          const original = readOriginal(path.join(dir, file))
          for (const [i, width] of WIDTHS.entries()) {
            // failOn "none" still converts slightly damaged files. Written under a temporary
            // name first, so an interrupted run never leaves a broken copy behind.
            await sharp(original, { failOn: "none" })
              .rotate()
              .resize({ width, withoutEnlargement: true })
              .jpeg({ quality: QUALITY, mozjpeg: true })
              .toFile(`${outputs[i]}.tmp`)
            fs.renameSync(`${outputs[i]}.tmp`, outputs[i])
          }
        }
        const { width, height } = await sharp(outputs.at(-1)).metadata()
        photos.push({ name, width, height, taken: await dateTaken(path.join(dir, file)), order: files.indexOf(file) })
      } catch (err) {
        problems.push(`${folder}/${file} skipped: ${err.message}`)
      }
    })

    // in the order they were taken; photos without a date go last, by file name
    photos.sort((a, b) => (a.taken || "9").localeCompare(b.taken || "9") || a.order - b.order)
    manifest[trip.slug] = photos.map(({ name, width, height }) => ({ name, width, height }))
    console.log(`${trip.title}: ${photos.length} photos`)
  }

  if (problems.length) {
    console.warn(`\nProblems:\n  ${problems.join("\n  ")}`)
    console.warn(`Folders found: ${folders.join(", ")}\n`)
  }
  fs.writeFileSync(MANIFEST, JSON.stringify(manifest, null, 1) + "\n")
  return manifest
}

async function upload(manifest) {
  const envFile = path.join(ROOT, ".env.local")
  if (fs.existsSync(envFile)) process.loadEnvFile(envFile)
  const { list, put } = await import("@vercel/blob")

  const existing = new Set()
  let cursor
  do {
    const page = await list({ prefix: "photography/", cursor })
    page.blobs.forEach((b) => existing.add(b.pathname))
    cursor = page.cursor
  } while (cursor)

  const pending = Object.entries(manifest)
    .flatMap(([slug, photos]) => photos.flatMap((p) => WIDTHS.map((w) => `${slug}/${p.name}-${w}.jpg`)))
    .filter((f) => !existing.has(`photography/${f}`))

  console.log(`\nBlob: ${existing.size} files already there, ${pending.length} to upload`)
  if (pending.length > MAX_UPLOADS) {
    throw new Error(`${pending.length} uploads is too close to the Hobby limit of 2,000 a month; nothing was uploaded`)
  }

  let done = 0
  await pool(pending, 4, async (file) => {
    await put(`photography/${file}`, fs.readFileSync(path.join(OUT, file)), {
      access: "private",
      contentType: "image/jpeg",
    })
    if (++done % 25 === 0) console.log(`  ${done} uploaded`)
  })
  console.log(`Done: ${done} uploaded`)
}

const manifest = await convert()
if (args.upload) await upload(manifest)
