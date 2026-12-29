import type React from "react"
import type { Metadata } from "next"
import { Chivo } from "next/font/google"
import { MainSiteButton, PhotoLink } from "./site-link"
import s from "./photography.module.css"

const chivo = Chivo({ subsets: ["latin", "latin-ext"], weight: ["400", "700"] })

// Not linked from the home page yet, so keep it out of search engines too
export const metadata: Metadata = {
  title: "Photography - Francisco Caldas",
  description: "Travel photography, one page per trip.",
  robots: { index: false, follow: false },
}

export default function PhotographyLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`${chivo.className} ${s.page}`}>
      <header className={s.header}>
        <PhotoLink href="/photography" aria-label="All trips" className={s.logo}>
          FC.
        </PhotoLink>
        <MainSiteButton className={s.siteButton} />
      </header>
      <main>{children}</main>
      <footer className={s.footer}>© Francisco Caldas</footer>
    </div>
  )
}
