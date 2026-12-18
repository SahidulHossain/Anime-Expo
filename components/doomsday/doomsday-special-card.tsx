"use client"

import Image from "next/image"
import Link from "next/link"
import { ArrowUpRight, Play } from "lucide-react"
import { useState } from "react"
import { doomsdayData } from "@/lib/doomsday-data"
import styles from "./doomsday.module.css"

export function DoomsdaySpecialCard() {
  const [artworkFailed, setArtworkFailed] = useState(false)

  return (
    <section className={`${styles.experience} ${styles.specialWrap}`} aria-label="AnimExpo exclusive movie feature">
      <article className={styles.specialCard}>
        {!artworkFailed && <Image className={styles.specialImage} src="/doomsday-wall.jpg" alt="Avengers: Doomsday logo against a shadowed metallic Doctor Doom helmet" fill sizes="100vw" loading="lazy" onError={() => setArtworkFailed(true)} />}
        <div className={styles.specialOverlay} aria-hidden="true" />
        <div className={styles.energyEdge} aria-hidden="true" />
        <div className={styles.energyParticles} aria-hidden="true" />
        <div className={styles.specialContent}>
          <span className={styles.exclusiveBadge}><span className={styles.badgeDot} aria-hidden="true" />ANIMEXPO EXCLUSIVE</span>
          <h2 className={styles.specialTitle}>{doomsdayData.title.toUpperCase()}</h2>
          <p className={styles.specialTagline}>{doomsdayData.tagline.toUpperCase()}</p>
          <div className={styles.metaLine} aria-label="Movie information">
            <span>{doomsdayData.productionCompanies[0]}</span>
            <span>{doomsdayData.releaseYear}</span>
            <span>{doomsdayData.genres.join(" / ")}</span>
            <span>{doomsdayData.franchise.phase}</span>
            <span>{doomsdayData.franchise.saga}</span>
          </div>
          <div className={styles.buttonRow}>
            <Link className={styles.actionButton} href="/movies/avengers-doomsday">EXPLORE MOVIE <ArrowUpRight size={16} aria-hidden="true" /></Link>
            <Link className={`${styles.actionButton} ${styles.actionButtonSecondary}`} href="/anime/avengers-doomsday"><Play size={15} fill="currentColor" aria-hidden="true" />WATCH NOW</Link>
          </div>
        </div>
      </article>
    </section>
  )
}
