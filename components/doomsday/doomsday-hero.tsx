import Image from "next/image"
import Link from "next/link"
import { ArrowDown, Play, Shield } from "lucide-react"
import { doomsdayData } from "@/lib/doomsday-data"
import styles from "./doomsday.module.css"

export function DoomsdayHero({ onViewTrailers }: { onViewTrailers: () => void }) {
  return (
    <header className={styles.pageHero}>
      <Image className={styles.pageHeroImage} src="/doomsday-main.webp" alt="Doctor Doom stands before an emerald-lit hall above the Avengers: Doomsday title" fill sizes="100vw" fetchPriority="high" onError={(event) => { event.currentTarget.style.display = "none" }} />
      <div className={styles.pageHeroShade} aria-hidden="true" />
      <div className={styles.pageHeroContent}>
        <p className={styles.eyebrow}><Shield size={15} aria-hidden="true" /> ANIMEXPO EXCLUSIVE EVENT</p>
        <h1 className={styles.heroTitle}>{doomsdayData.title.toUpperCase()}</h1>
        <p className={styles.heroTagline}>{doomsdayData.tagline}</p>
        <div className={styles.heroFacts} aria-label="Release and franchise details">
          <span>{doomsdayData.releaseYear}</span>
          <span>{doomsdayData.franchise.name}</span>
          <span>{doomsdayData.franchise.phase}</span>
          <span>{doomsdayData.franchise.saga}</span>
          <span>Film {doomsdayData.franchise.mcuFilmNumber}</span>
          <span>{doomsdayData.runtimeMinutes.min}–{doomsdayData.runtimeMinutes.max} min estimated</span>
          <span>{doomsdayData.country}</span>
          <span>{doomsdayData.languages.join(", ")}</span>
        </div>
        <div className={styles.buttonRow}>
          <Link className={styles.actionButton} href="/anime/avengers-doomsday"><Play size={15} fill="currentColor" aria-hidden="true" />WATCH NOW</Link>
          <button className={`${styles.actionButton} ${styles.actionButtonSecondary}`} type="button" onClick={onViewTrailers}>VIEW TRAILERS <ArrowDown size={15} aria-hidden="true" /></button>
        </div>
      </div>
    </header>
  )
}
