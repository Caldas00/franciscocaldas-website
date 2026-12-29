"use client"

import { Suspense, type ComponentProps } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"

// Adding ?site to a photography URL shows a button back to the main site.
// Without it (the default, e.g. a link sent to a friend) nothing points there.
const useSiteFlag = () => useSearchParams().has("site")

type Props = Omit<ComponentProps<typeof Link>, "href"> & { href: string }

function FlaggedLink({ href, ...props }: Props) {
  return <Link href={useSiteFlag() ? `${href}?site` : href} {...props} />
}

/** Link between photography pages that keeps ?site, so the button stays while browsing */
export function PhotoLink(props: Props) {
  return (
    <Suspense fallback={<Link {...props} />}>
      <FlaggedLink {...props} />
    </Suspense>
  )
}

function Button({ className }: { className?: string }) {
  if (!useSiteFlag()) return null
  return (
    <Link href="/" className={className}>
      ← Main site
    </Link>
  )
}

export function MainSiteButton(props: { className?: string }) {
  return (
    <Suspense>
      <Button {...props} />
    </Suspense>
  )
}
